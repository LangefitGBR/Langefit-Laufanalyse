// Verbindung zur Supabase-Datenbank der Laufschule.
// Beide Werte stehen in Supabase unter Project Settings → API.
// Der "anon"/"publishable" Key darf öffentlich sein; der Zugriff ist über die Datenbankregeln geschützt.
// Niemals den "service_role"/"secret" Key hier eintragen.
// Solange die Werte leer sind, läuft die Seite im Demo-Modus ohne Speichern.
window.LANGEFIT_CONFIG = {
  supabaseUrl: "https://sanagslcxxcycglkbwna.supabase.co",
  supabaseAnonKey: "sb_publishable_jJQDR2wg1o3ho2hFqpnCBA_QYXMjBJK",
  // Größte Videodatei, die gespeichert wird (im kostenlosen Supabase-Tarif sind es 50 MB pro Datei)
  maxVideoMB: 50,
  // Kundenbericht und Vergleichsbericht für Kund:innen anzeigen (true) oder vorerst ausblenden (false)
  kundenbericht: false
};
