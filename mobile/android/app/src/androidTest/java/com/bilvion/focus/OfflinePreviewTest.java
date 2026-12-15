package com.bilvion.focus;

import static org.junit.Assert.*;

import android.content.Context;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import org.junit.Test;
import org.junit.runner.RunWith;

@RunWith(AndroidJUnit4.class)
public class OfflinePreviewTest {
    @Test
    public void previewHasSeparateIdentityAndNoInternetPermission() {
        Context app = InstrumentationRegistry.getInstrumentation().getTargetContext();
        assertEquals("com.bilvion.focus.preview", app.getPackageName());
        assertEquals(PackageManager.PERMISSION_DENIED,
                app.checkSelfPermission(android.Manifest.permission.INTERNET));
        assertEquals(0, app.getApplicationInfo().flags & ApplicationInfo.FLAG_ALLOW_BACKUP);
    }
}
