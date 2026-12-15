package com.bilvion.focus;

import android.content.Context;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;

/** Private, versioned local document store. Not a cloud identity or encrypted vault. */
public final class OfflineStore extends SQLiteOpenHelper {
    private static final int VERSION = 1;
    public OfflineStore(Context context) {
        super(context.getApplicationContext(), "bilvion-local.db", null, VERSION);
    }
    @Override public void onCreate(SQLiteDatabase db) {
        db.execSQL("CREATE TABLE documents (collection TEXT NOT NULL, id TEXT NOT NULL, payload TEXT NOT NULL, revision INTEGER NOT NULL CHECK(revision > 0), PRIMARY KEY(collection,id))");
    }
    @Override public void onUpgrade(SQLiteDatabase db, int oldVersion, int newVersion) {
        throw new IllegalStateException("Missing database migration");
    }
    private static void validate(String collection, String id) {
        if (collection == null || !collection.matches("[a-z][a-z0-9_-]{0,63}") ||
            id == null || !id.matches("[A-Za-z0-9_-]{1,128}")) {
            throw new IllegalArgumentException("Invalid document key");
        }
    }
    public static final class Document {
        public final String payload;
        public final long revision;
        Document(String payload, long revision) { this.payload = payload; this.revision = revision; }
    }
    public Document read(String collection, String id) {
        validate(collection,id);
        try (Cursor c = getReadableDatabase().query("documents", new String[]{"payload","revision"},
                "collection=? AND id=?", new String[]{collection,id}, null,null,null)) {
            return c.moveToFirst() ? new Document(c.getString(0),c.getLong(1)) : null;
        }
    }
    /** expectedRevision=0 creates only; returns -1 on conflict. */
    public long write(String collection, String id, String payload, long expectedRevision) {
        validate(collection,id);
        if (payload == null || payload.length() > 250000 || expectedRevision < 0 ||
                expectedRevision == Long.MAX_VALUE) throw new IllegalArgumentException("Invalid document");
        SQLiteDatabase db = getWritableDatabase();
        db.beginTransaction();
        try {
            ContentValues values = new ContentValues();
            values.put("payload",payload);
            values.put("revision",expectedRevision+1);
            boolean success;
            if (expectedRevision == 0) {
                values.put("collection",collection);
                values.put("id",id);
                success = db.insertWithOnConflict("documents",null,values,SQLiteDatabase.CONFLICT_IGNORE) != -1;
            } else {
                success = db.update("documents",values,"collection=? AND id=? AND revision=?",
                    new String[]{collection,id,Long.toString(expectedRevision)}) == 1;
            }
            db.setTransactionSuccessful();
            return success ? expectedRevision+1 : -1;
        } finally { db.endTransaction(); }
    }
}
