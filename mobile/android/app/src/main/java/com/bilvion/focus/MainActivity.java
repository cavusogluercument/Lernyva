package com.bilvion.focus;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override public void onCreate(Bundle savedInstanceState) {
        registerPlugin(LocalStudyPlugin.class);
        registerPlugin(LocalInferencePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
