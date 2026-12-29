package org.orionos.preview;

import android.app.Activity;
import android.os.Bundle;
import android.content.Intent;
import android.content.ActivityNotFoundException;
import android.speech.RecognizerIntent;
import android.speech.tts.TextToSpeech;
import java.util.Locale;
import java.text.SimpleDateFormat;
import java.util.Date;
import android.os.Handler;
import android.os.Looper;
import android.graphics.Color;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.widget.*;
import org.json.*;
import java.net.*;
import java.io.*;
import java.util.ArrayList;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class MainActivity extends Activity {
    private EditText message, endpoint, token;
    private TextView status, clock;
    private final Handler clockHandler = new Handler(Looper.getMainLooper());
    private final Runnable clockTick = new Runnable() {
        @Override public void run() {
            if (clock != null && !closed) {
                clock.setText(new SimpleDateFormat("EEEE, d 'de' MMMM • HH:mm", new Locale("pt", "BR")).format(new Date()));
                clockHandler.postDelayed(this, 30000);
            }
        }
    };
    private Button send, mic;
    private TextToSpeech speech;
    private boolean speechReady;
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private boolean closed;
    private static final int SPEECH = 41;
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        speech = new TextToSpeech(this, result -> {
            if (result == TextToSpeech.SUCCESS) {
                int language = speech.setLanguage(new Locale("pt", "BR"));
                speechReady = language != TextToSpeech.LANG_MISSING_DATA && language != TextToSpeech.LANG_NOT_SUPPORTED;
            }
        });
        ScrollView scroll = new ScrollView(this);
        LinearLayout panel = new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setPadding(dp(20),dp(28),dp(20),dp(24));
        panel.setBackgroundColor(Color.rgb(8,18,32));
        scroll.setBackgroundColor(Color.rgb(8,18,32));
        scroll.addView(panel);
        TextView title = new TextView(this);
        title.setText("✦  ORION OS"); title.setTextSize(32); title.setTextColor(Color.rgb(96,220,255)); title.setTypeface(android.graphics.Typeface.DEFAULT_BOLD);
        panel.addView(title);
        clock = new TextView(this);
        clock.setTextColor(Color.rgb(150,190,215)); clock.setTextSize(14);
        clock.setPadding(0,dp(4),0,dp(14)); panel.addView(clock);
        TextView info = new TextView(this);
        info.setText("Assistente • prévia Android\nIA exige servidor remoto configurado. Voz usa o reconhecedor do Android.");
        info.setTextColor(Color.rgb(190,208,227)); info.setTextSize(15); info.setPadding(0,dp(8),0,dp(20)); panel.addView(info);
        endpoint = field(panel,"URL HTTPS da ponte (ex.: https://servidor/api/chat)");
        endpoint.setSingleLine(true);
        endpoint.setText(getPreferences(MODE_PRIVATE).getString("bridge_url", ""));
        token = field(panel,"Token da ponte");
        token.setSingleLine(true);
        token.setInputType(129);
        token.setSaveEnabled(false);
        message = field(panel,"Digite sua mensagem");
        message.setSingleLine(false);
        message.setImeOptions(EditorInfo.IME_ACTION_SEND);
        message.setOnEditorActionListener((view, actionId, event) -> {
            if (actionId == EditorInfo.IME_ACTION_SEND) { submit(); return true; }
            return false;
        });
        send = new Button(this); send.setText("Enviar mensagem"); styleButton(send); panel.addView(send);
        mic = new Button(this); mic.setText("Falar com ORION"); styleButton(mic); panel.addView(mic);
        status = new TextView(this); status.setTextColor(Color.WHITE);
        status.setText("Pronto. Sem servidor conectado."); status.setPadding(dp(14),dp(14),dp(14),dp(14)); status.setBackground(round(Color.rgb(20,38,57))); panel.addView(status);
        send.setOnClickListener(v -> submit());
        mic.setOnClickListener(v -> {
            Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            i.putExtra(RecognizerIntent.EXTRA_LANGUAGE,"pt-BR");
            try { startActivityForResult(i,SPEECH); }
            catch (ActivityNotFoundException e) { status.setText("Reconhecimento de voz indisponível neste aparelho."); }
        });
        setContentView(scroll);
        clockHandler.post(clockTick);
    }
    private int dp(int n) { return Math.round(n * getResources().getDisplayMetrics().density); }
    private android.graphics.drawable.GradientDrawable round(int color) {
        android.graphics.drawable.GradientDrawable d=new android.graphics.drawable.GradientDrawable();
        d.setColor(color); d.setCornerRadius(dp(14)); return d;
    }
    private void styleButton(Button b) {
        b.setAllCaps(false); b.setTextColor(Color.WHITE); b.setBackground(round(Color.rgb(24,91,128)));
        b.setMinHeight(dp(48));
        LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(-1,-2); p.setMargins(0,dp(6),0,dp(6)); b.setLayoutParams(p);
    }
    private EditText field(LinearLayout panel,String hint) {
        EditText e = new EditText(this); e.setHint(hint);
        e.setTextColor(Color.WHITE); e.setHintTextColor(Color.rgb(165,185,205)); e.setBackground(round(Color.rgb(20,38,57))); e.setPadding(dp(14),dp(12),dp(14),dp(12));
        panel.addView(e); return e;
    }
    @Override protected void onActivityResult(int request,int result,Intent data) {
        super.onActivityResult(request,result,data);
        if(request==SPEECH && result==RESULT_OK && data!=null) {
            ArrayList<String> words=data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
            if(words!=null && !words.isEmpty()) { message.setText(words.get(0)); status.setText("Voz capturada. Toque em Enviar."); }
        }
    }
    private void submit() {
        final String text=message.getText().toString().trim();
        final String url=endpoint.getText().toString().trim();
        final String secret=token.getText().toString().trim();
        if(text.isEmpty()) { status.setText("Digite ou fale primeiro."); return; }
        if (secret.isEmpty()) {
            status.setText("Informe o token do servidor de IA."); return;
        }
        try {
            URL parsed = new URL(url);
            if (!"https".equalsIgnoreCase(parsed.getProtocol()) || parsed.getHost().isEmpty() || parsed.getUserInfo() != null) {
                status.setText("Informe uma URL HTTPS válida, sem usuário ou senha no endereço."); return;
            }
        } catch (MalformedURLException e) {
            status.setText("URL inválida. Informe o endereço HTTPS completo do servidor."); return;
        }
        getPreferences(MODE_PRIVATE).edit().putString("bridge_url", url).apply();
        send.setEnabled(false); status.setText("Consultando servidor...");
        worker.execute(() -> {
            HttpURLConnection c=null;
            String answer;
            try {
                URL u=new URL(url);
                if(!"https".equalsIgnoreCase(u.getProtocol())) throw new IOException("HTTPS obrigatório");
                c=(HttpURLConnection)u.openConnection();
                c.setInstanceFollowRedirects(false);
                c.setConnectTimeout(15000); c.setReadTimeout(90000);
                c.setRequestMethod("POST"); c.setDoOutput(true);
                c.setRequestProperty("Content-Type","application/json; charset=utf-8");
                c.setRequestProperty("Authorization","Bearer "+secret);
                JSONObject m=new JSONObject(); m.put("role","user"); m.put("content",text);
                JSONObject body=new JSONObject(); body.put("messages",new JSONArray().put(m));
                try(OutputStream out=c.getOutputStream()) { out.write(body.toString().getBytes("UTF-8")); }
                int code=c.getResponseCode();
                if(code!=200) throw new IOException("HTTP "+code);
                StringBuilder s=new StringBuilder();
                try(BufferedReader in=new BufferedReader(new InputStreamReader(c.getInputStream(),"UTF-8"))) {
                    String line; while((line=in.readLine())!=null) { s.append(line); if(s.length()>1000000) throw new IOException("Resposta muito grande"); }
                }
                answer=new JSONObject(s.toString()).getString("text");
            } catch(Exception e) { answer="Falha na consulta. Confira a URL, o token e o servidor."; }
            finally { if(c!=null) c.disconnect(); }
            final String result=answer;
            runOnUiThread(() -> { if(!closed) { status.setText(result); send.setEnabled(true); speak(result); } });
        });
    }
    private void speak(String text) {
        if (speechReady && speech != null && text != null && !text.isEmpty()) {
            speech.speak(text, TextToSpeech.QUEUE_FLUSH, null);
        }
    }
    @Override protected void onDestroy() {
        closed=true;
        clockHandler.removeCallbacks(clockTick);
        worker.shutdownNow();
        if (speech != null) { speech.stop(); speech.shutdown(); }
        super.onDestroy();
    }
}
