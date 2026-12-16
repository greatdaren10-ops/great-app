package com.ohiole.drip;

import android.content.SharedPreferences;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "DripWidget")
public class DripWidgetPlugin extends Plugin {
    @PluginMethod
    public void update(PluginCall call) {
        SharedPreferences p = DripWidgetProvider.prefs(getContext());
        float pending = p.getFloat("pending", 0f);
        Double oz = call.getDouble("oz", 0d), goal = call.getDouble("goal", 64d), addOz = call.getDouble("addOz", 8d);
        p.edit()
                .putFloat("oz", oz.floatValue() + pending)
                .putFloat("goal", goal.floatValue())
                .putString("unit", call.getString("unit", "oz"))
                .putInt("streak", call.getInt("streak", 0))
                .putFloat("addOz", addOz.floatValue())
                .putString("day", DripWidgetProvider.today())
                .apply();
        DripWidgetProvider.refreshAll(getContext());
        call.resolve();
    }

    @PluginMethod
    public void takePending(PluginCall call) {
        SharedPreferences p = DripWidgetProvider.prefs(getContext());
        float v = p.getFloat("pending", 0f);
        p.edit().putFloat("pending", 0f).apply();
        JSObject r = new JSObject();
        r.put("oz", v);
        call.resolve(r);
    }
}
