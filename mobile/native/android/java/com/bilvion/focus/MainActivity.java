package com.bilvion.focus;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private boolean lightAppTheme = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(FocusToolsPlugin.class);
        registerPlugin(AssistantVoicePlugin.class);
        registerPlugin(WorkspaceExportPlugin.class);
        registerPlugin(StudyVisionPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        applySystemBarTheme(false);
    }

    // Android status/navigation icon contrast follows the actual BILVION theme,
    // not the OS theme. This is especially important for edge-to-edge WebViews.
    public void applySystemBarTheme(boolean light) {
        lightAppTheme = light;
        WindowInsetsControllerCompat bars =
            WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        bars.setAppearanceLightStatusBars(light);
        bars.setAppearanceLightNavigationBars(light);
    }

    @Override
    public void onResume() {
        super.onResume();
        applySystemBarTheme(lightAppTheme);
    }
}
