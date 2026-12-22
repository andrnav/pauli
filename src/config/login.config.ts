/**
 * Login screen settings. The login screen is intentionally neutral.
 *
 * NOTE: this is a client-side check. If you publish the app publicly, move the
 * email/PIN verification to a server endpoint (set `verifyEndpoint`) so the
 * allowed values never ship inside the JavaScript bundle.
 */
export const loginConfig = {
  allowedEmails: ["paulina2002@gmail.com", "smirnovaite.2002@gmail.com", "paulina@folab.lt"],
  pin: "2002",
  /** Optional server-side verifier: POST {email, pin} -> {ok: boolean}. Empty = local check. */
  verifyEndpoint: "",
  texts: {
    title: "Prisijungti",
    subtitle: "Įveskite savo el. paštą, kad tęstumėte.",
    emailLabel: "El. paštas",
    emailPlaceholder: "vardas@pastas.lt",
    continue: "Tęsti",
    emailError: "Šis el. pašto adresas nepripažintas.",
    invalidEmailFormat: "Įveskite galiojantį el. pašto adresą.",
    forgot: "Pamiršau prisijungimą",
    forgotHint:
      "Netinkamas prisijungimas? Pabandyk dar kartą įvesti savo el. paštą, o PIN pasirink kokią nors svarbią datą. 😏",
    pinTitle: "PIN",
    pinSubtitle: "Įveskite 4 skaitmenų kodą.",
    pinError: "Neteisingas PIN kodas. Bandykite dar kartą.",
    back: "Keisti el. paštą",
    clear: "Išvalyti",
    delete: "Ištrinti",
  },
  pinLength: 4,
  errorShakeMs: 500,
};
