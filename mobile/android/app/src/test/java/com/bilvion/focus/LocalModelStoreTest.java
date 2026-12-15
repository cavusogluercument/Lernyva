package com.bilvion.focus;

import org.junit.Rule;
import org.junit.Test;
import org.junit.rules.TemporaryFolder;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.security.MessageDigest;
import static org.junit.Assert.*;

public class LocalModelStoreTest {
    @Rule public TemporaryFolder tmp = new TemporaryFolder();

    private static byte[] fixture() {
        byte[] bytes = new byte[32];
        bytes[0]='G'; bytes[1]='G'; bytes[2]='U'; bytes[3]='F';
        return bytes;
    }
    private static String sha(byte[] bytes) throws Exception {
        StringBuilder result = new StringBuilder();
        for (byte b : MessageDigest.getInstance("SHA-256").digest(bytes))
            result.append(String.format(java.util.Locale.ROOT, "%02x", b & 255));
        return result.toString();
    }
    @Test public void validManifestInstallListAndRemove() throws Exception {
        LocalModelStore store = new LocalModelStore(tmp.getRoot());
        byte[] data = fixture();
        store.install("sample", new ByteArrayInputStream(data), data.length, sha(data));
        assertArrayEquals(new String[]{"sample.gguf"}, store.list());
        assertEquals(data.length, store.installed("sample").length());
        assertTrue(store.remove("sample"));
        assertFalse(store.remove("sample"));
        assertEquals(0, store.list().length);
    }
    @Test public void invalidHashIsNotPromoted() throws Exception {
        LocalModelStore store = new LocalModelStore(tmp.getRoot());
        byte[] data = fixture();
        assertThrows(IOException.class, () -> store.install("sample", new ByteArrayInputStream(data),
            data.length, "0".repeat(64)));
        assertEquals(0, store.list().length);
        assertEquals(0, new java.io.File(tmp.getRoot(), "local-models").list().length);
    }
    @Test public void traversalIsRejected() throws Exception {
        LocalModelStore store = new LocalModelStore(tmp.getRoot());
        assertThrows(IllegalArgumentException.class, () -> store.installed("../sample"));
        assertThrows(IllegalArgumentException.class, () -> store.remove("../sample"));
    }
}
