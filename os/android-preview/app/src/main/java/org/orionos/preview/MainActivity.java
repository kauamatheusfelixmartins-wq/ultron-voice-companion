package org.orionos.preview;

import android.app.Activity;
import android.os.Bundle;
import android.graphics.Color;
import android.view.Gravity;
import android.widget.LinearLayout;
import android.widget.TextView;

public class MainActivity extends Activity {
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        LinearLayout panel = new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setGravity(Gravity.CENTER);
        panel.setPadding(24, 24, 24, 24);
        panel.setBackgroundColor(Color.rgb(8, 18, 32));
        addLabel(panel, "ORION OS", 32, Color.rgb(80, 215, 255));
        addLabel(panel, "Prévia Android", 18, Color.WHITE);
        addLabel(panel, "Interface experimental • 2D", 15, Color.LTGRAY);
        addLabel(panel, "Voz e agentes ainda não disponíveis", 14, Color.LTGRAY);
        setContentView(panel);
    }
    private void addLabel(LinearLayout panel, String value, int size, int color) {
        TextView label = new TextView(this);
        label.setText(value);
        label.setTextSize(size);
        label.setTextColor(color);
        label.setGravity(Gravity.CENTER);
        label.setPadding(0, 12, 0, 12);
        panel.addView(label);
    }
}
