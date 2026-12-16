package com.ohiole.drip;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(DripWidgetPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
