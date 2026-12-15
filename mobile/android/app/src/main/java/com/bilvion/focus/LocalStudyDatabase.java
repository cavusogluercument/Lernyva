package com.bilvion.focus;

import android.content.Context;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;

/** Local-only schema foundation. Cloud identities are not stored here. */
public final class LocalStudyDatabase extends SQLiteOpenHelper {
    public static final int VERSION = 1;
    public LocalStudyDatabase(Context context) {
        super(context.getApplicationContext(), "bilvion-study.db", null, VERSION);
    }
    @Override public void onCreate(SQLiteDatabase db) {
        db.execSQL("CREATE TABLE study_records (namespace TEXT NOT NULL, record_id TEXT NOT NULL, payload TEXT NOT NULL, revision INTEGER NOT NULL CHECK(revision > 0), updated_at INTEGER NOT NULL CHECK(updated_at >= 0), PRIMARY KEY(namespace, record_id))");
    }
    @Override public void onUpgrade(SQLiteDatabase db, int oldVersion, int newVersion) {
        throw new IllegalStateException("Explicit migration required: " + oldVersion + " -> " + newVersion);
    }
    @Override public void onDowngrade(SQLiteDatabase db, int oldVersion, int newVersion) {
        throw new IllegalStateException("Database downgrade is not supported");
    }
}
