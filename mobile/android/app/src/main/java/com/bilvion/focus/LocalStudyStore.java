package com.bilvion.focus;

import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;

final class LocalStudyStore extends LocalStudyDatabase {
    LocalStudyStore(Context context) {
        super(context);
    }

    private static void validate(String namespace, String key) {
        if (namespace == null || !namespace.matches("[a-z][a-z0-9_-]{0,63}") ||
            key == null || key.isEmpty() || key.length() > 200 || key.indexOf(0) >= 0)
            throw new IllegalArgumentException("Invalid record identity");
    }

    static final class Record {
        final String payload;
        final long revision;
        Record(String payload, long revision) {
            this.payload = payload;
            this.revision = revision;
        }
    }

    Record read(String namespace, String key) {
        validate(namespace, key);
        try (Cursor c = getReadableDatabase().query("study_records",
                new String[]{"payload", "revision"}, "namespace=? AND record_id=?",
                new String[]{namespace, key}, null, null, null)) {
            return c.moveToFirst() ? new Record(c.getString(0), c.getLong(1)) : null;
        }
    }

    org.json.JSONArray listKeys(String namespace, String after) {
        validate(namespace, after.isEmpty() ? "_" : after);
        org.json.JSONArray keys = new org.json.JSONArray();
        try (Cursor c = getReadableDatabase().query("study_records",
                new String[]{"record_id"}, "namespace=? AND record_id>?",
                new String[]{namespace, after}, null, null, "record_id ASC", "101")) {
            while (c.moveToNext()) keys.put(c.getString(0));
        }
        return keys;
    }

    // Zero means create only; a positive revision means compare-and-swap.
    // Returns zero on conflict, otherwise the new revision.
    long write(String namespace, String key, String payload, long expected) {
        validate(namespace, key);
        if (payload == null || payload.getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 1000000 ||
            expected < 0 || expected >= 9007199254740991L)
            throw new IllegalArgumentException("Invalid payload or revision");
        SQLiteDatabase db = getWritableDatabase();
        ContentValues values = new ContentValues();
        values.put("payload", payload);
        values.put("revision", expected + 1);
        values.put("updated_at", System.currentTimeMillis());
        if (expected == 0) {
            values.put("namespace", namespace);
            values.put("record_id", key);
            return db.insertWithOnConflict("study_records", null, values, SQLiteDatabase.CONFLICT_IGNORE) == -1 ? 0 : 1;
        }
        return db.update("study_records", values, "namespace=? AND record_id=? AND revision=?",
            new String[]{namespace, key, Long.toString(expected)}) == 1 ? expected + 1 : 0;
    }
}
