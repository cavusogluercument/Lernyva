package com.bilvion.focus;

import java.io.*;
import java.security.MessageDigest;

public final class LocalModelStore {
    private final File directory;
    public LocalModelStore(File filesDir) throws IOException {
        directory = new File(filesDir, "local-models");
        if (!directory.isDirectory() && !directory.mkdirs()) throw new IOException("Model directory unavailable");
    }
    private File model(String id) {
        if (id == null || !id.matches("[a-zA-Z0-9_-]{1,80}")) throw new IllegalArgumentException("Invalid model id");
        return new File(directory, id + ".gguf");
    }
    public synchronized File install(String id, InputStream source, long expectedBytes, String sha256) throws Exception {
        if (expectedBytes < 24 || sha256 == null || !sha256.matches("[a-fA-F0-9]{64}")) throw new IllegalArgumentException("Invalid model manifest");
        File target = model(id);
        if (target.exists()) throw new IOException("Model already exists");
        long reserve = 256L * 1024 * 1024;
        if (directory.getUsableSpace() < reserve || expectedBytes > directory.getUsableSpace() - reserve) throw new IOException("Insufficient storage");
        File temp = File.createTempFile("import-", ".part", directory);
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            long count = 0;
            try (DataInputStream in = new DataInputStream(source); FileOutputStream out = new FileOutputStream(temp)) {
                byte[] magic = new byte[4];
                in.readFully(magic);
                if (magic[0]!=71 || magic[1]!=71 || magic[2]!=85 || magic[3]!=70) throw new IOException("Invalid GGUF magic");
                out.write(magic); digest.update(magic); count=4;
                byte[] buffer = new byte[65536];
                int n;
                while ((n=in.read(buffer))!=-1) {
                    if (n > expectedBytes-count) throw new IOException("Model exceeds declared size");
                    out.write(buffer,0,n); digest.update(buffer,0,n); count+=n;
                }
                out.getFD().sync();
            }
            StringBuilder hex = new StringBuilder();
            for (byte b : digest.digest()) hex.append(String.format(java.util.Locale.ROOT,"%02x",b & 255));
            if (count!=expectedBytes || !hex.toString().equalsIgnoreCase(sha256)) throw new IOException("Model integrity mismatch");
            if (!temp.renameTo(target)) throw new IOException("Model promotion failed");
            return target;
        } finally { if (temp.exists()) temp.delete(); }
    }
    public File installed(String id) throws IOException {
        File file = model(id);
        if (!file.isFile()) throw new IOException("Model not installed");
        return file;
    }
    public synchronized String[] list() throws IOException {
        String[] names = directory.list((dir,name)->name.matches("[a-zA-Z0-9_-]{1,80}\\.gguf"));
        if (names==null) throw new IOException("Model listing unavailable");
        java.util.Arrays.sort(names);
        return names;
    }
    public synchronized boolean remove(String id) throws IOException {
        File file = model(id);
        if (!file.exists()) return false;
        if (!file.delete()) throw new IOException("Model removal failed");
        return true;
    }
}
