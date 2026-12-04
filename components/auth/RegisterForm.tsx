"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { PinInput, PinInputField } from "@chakra-ui/pin-input";
import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";
import { Check, Mail, Store, User } from "lucide-react";
import { BRAND_NAME, TERMS_URL, menuHost } from "@/src/config/site";
import {
  register,
  sendSignupCode,
  verifySignupCode,
  type RegisterState,
} from "@/actions/auth/create-account-action";
import { Button, TextField, cn } from "@/components/ui/fluvi";
import CountrySelect from "../ui/CountrySelect";
import PasswordField from "./PasswordField";
import { AuthNotice } from "./AuthCard";

type Step = "email" | "code" | "details";

type Props = {
  invite: string;
  /** Correo ya verificado con este link (vuelve a la página después de verificar). */
  verifiedEmail: string | null;
  /** Vienen del botón del correo: llenan y envían el código solos. */
  initialEmail: string;
  initialCode: string;
};

/** Mismo criterio que el backend para armar el subdominio del menú. */
const toDomainSlug = (name: string) =>
  name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");

const STEPS: { key: Step; label: string }[] = [
  { key: "email", label: "Correo" },
  { key: "code", label: "Código" },
  { key: "details", label: "Tu cuenta" },
];

function Stepper({ step }: { step: Step }) {
  const current = STEPS.findIndex((s) => s.key === step);
  return (
    <ol className="mb-2 flex items-center justify-center gap-2 text-xs font-bold">
      {STEPS.map((s, i) => (
        <li key={s.key} className="flex items-center gap-2">
          <span
            className={cn(
              "flex size-6 items-center justify-center rounded-full",
              i < current && "bg-brand-primary text-white",
              i === current && "bg-brand-primary text-white ring-4 ring-brand-primary/15",
              i > current && "bg-surface-muted text-ink-disabled"
            )}
          >
            {i < current ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}
          </span>
          <span className={i <= current ? "text-ink" : "text-ink-disabled"}>{s.label}</span>
          {i < STEPS.length - 1 && <span className="h-px w-5 bg-line-strong" aria-hidden />}
        </li>
      ))}
    </ol>
  );
}

const pinClass =
  "h-14 w-11 rounded-sm border border-line-strong bg-surface-card text-center text-lg font-bold text-ink shadow-soft focus:border-brand-primary focus:shadow-focus focus:outline-none";

export default function RegisterForm({ invite, verifiedEmail, initialEmail, initialCode }: Props) {
  const autoVerify = !verifiedEmail && !!initialEmail && !!initialCode;
  const [step, setStep] = useState<Step>(verifiedEmail ? "details" : autoVerify ? "code" : "email");
  const [email, setEmail] = useState(verifiedEmail ?? initialEmail);
  const [code, setCode] = useState(autoVerify ? initialCode : "");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const requestCode = async () => {
    setBusy(true);
    setError("");
    const result = await sendSignupCode(invite, email);
    setBusy(false);
    if (!result.ok) {
      setError(result.error ?? "No pudimos enviar el código.");
      return;
    }
    setNotice(result.message ?? "");
    setCode("");
    setStep("code");
  };

  const checkCode = async (value: string) => {
    setBusy(true);
    setError("");
    const result = await verifySignupCode(invite, email, value);
    setBusy(false);
    if (!result.ok) {
      setError(result.error ?? "No pudimos verificar el código.");
      setCode("");
      return;
    }
    setNotice("");
    setStep("details");
    // Quita el código de la barra de direcciones.
    window.history.replaceState(null, "", `/auth/register?invite=${encodeURIComponent(invite)}`);
  };

  // Desde el botón del correo: el código ya viene, se envía solo una vez.
  const autoRan = useRef(false);
  useEffect(() => {
    if (!autoVerify || autoRan.current) return;
    autoRan.current = true;
    void checkCode(initialCode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex w-full flex-col gap-4">
      <Stepper step={step} />

      {step === "email" && (
        <form
          className="flex flex-col gap-4"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void requestCode();
          }}
        >
          <p className="text-center text-sm text-ink-secondary">
            Escribe tu correo. Te enviaremos un código para verificarlo.
          </p>
          <TextField
            label="Correo"
            id="email"
            type="email"
            name="email"
            placeholder="tucorreo@ejemplo.com"
            autoComplete="email"
            autoFocus
            icon={<Mail className="size-4" />}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            help="Con este correo vas a entrar a tu panel."
          />
          {error && <AuthNotice tone="danger">{error}</AuthNotice>}
          <Button type="submit" size="lg" fullWidth loading={busy} disabled={!email.trim()}>
            {busy ? "Enviando..." : "Enviar código"}
          </Button>
        </form>
      )}

      {step === "code" && (
        <div className="flex flex-col gap-4">
          <p className="text-center text-sm text-ink-secondary">
            {notice || "Escribe el código de 6 dígitos que te enviamos a"}{" "}
            {!notice && <span className="font-bold text-ink">{email}</span>}
          </p>
          <div className="my-1 flex justify-center gap-2 sm:gap-3">
            <PinInput
              value={code}
              onChange={(v) => setCode(v)}
              onComplete={(v) => void checkCode(v)}
              otp
              isDisabled={busy}
            >
              {Array.from({ length: 6 }, (_, i) => (
                <PinInputField key={i} className={pinClass} />
              ))}
            </PinInput>
          </div>
          {busy && <p className="text-center text-sm font-semibold text-ink-secondary">Verificando...</p>}
          {error && <AuthNotice tone="danger">{error}</AuthNotice>}
          <div className="flex items-center justify-between border-t border-line pt-4 text-sm">
            <button
              type="button"
              onClick={() => {
                setError("");
                setStep("email");
              }}
              className="cursor-pointer font-semibold text-ink-secondary hover:text-ink"
            >
              Cambiar correo
            </button>
            <button
              type="button"
              onClick={() => void requestCode()}
              disabled={busy}
              className="cursor-pointer font-bold text-brand-primary hover:text-brand-hover disabled:opacity-50"
            >
              Reenviar código
            </button>
          </div>
        </div>
      )}

      {step === "details" && <DetailsForm invite={invite} email={email} />}
    </div>
  );
}

const emptyState: RegisterState = {
  errors: [],
  data: { ownerName: "", businessName: "", phone: "", country: "" },
};

function DetailsForm({ invite, email }: { invite: string; email: string }) {
  const [state, dispatch, isPending] = useActionState(register.bind(null, invite, email), emptyState);
  const [businessName, setBusinessName] = useState(state.data.businessName);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const slug = toDomainSlug(businessName);

  return (
    <form
      className="flex flex-col gap-4"
      noValidate
      action={dispatch}
    >
      <AuthNotice tone="success">Correo verificado: {email}</AuthNotice>

      <TextField
        label="Tu nombre"
        id="ownerName"
        name="ownerName"
        placeholder="Ej: Carlos Pérez"
        autoComplete="name"
        icon={<User className="size-4" />}
        defaultValue={state.data.ownerName}
      />

      <TextField
        label="Nombre de tu negocio"
        id="businessName"
        name="businessName"
        placeholder="Ej: La Esquina Burger"
        autoComplete="organization"
        icon={<Store className="size-4" />}
        value={businessName}
        onChange={(e) => setBusinessName(e.target.value)}
        help={
          <>
            Es el nombre que verán tus clientes y la dirección de tu menú:{" "}
            <span className="font-bold text-ink">{slug ? menuHost(slug) : menuHost("tu-negocio")}</span>
            . No se puede cambiar después.
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <PasswordField
          label="Contraseña"
          id="password"
          name="password"
          placeholder="Mínimo 8 caracteres"
          autoComplete="new-password"
        />
        <PasswordField
          label="Repetir contraseña"
          id="password_confirmation"
          name="password_confirmation"
          placeholder="••••••••"
          autoComplete="new-password"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-[13px] font-bold text-ink" htmlFor="phone">
          Celular
        </label>
        <PhoneInput
          id="phone"
          name="phone"
          defaultCountry="CO"
          international
          defaultValue={state.data.phone}
          className="flex h-11 w-full items-center rounded-sm border border-line-strong bg-surface-card px-3 text-base text-ink shadow-soft focus-within:border-brand-primary focus-within:shadow-focus [&_input]:bg-transparent [&_input]:outline-none"
          onChange={() => {}}
        />
      </div>

      <CountrySelect defaultValue={state.data.country || ""} name="country" />

      <label htmlFor="acceptTerms" className="flex cursor-pointer items-start gap-2 text-sm text-ink-secondary">
        <input
          className="mt-0.5 size-4 shrink-0 rounded-xs accent-brand-primary"
          type="checkbox"
          name="acceptTerms"
          id="acceptTerms"
          checked={acceptTerms}
          onChange={(e) => setAcceptTerms(e.target.checked)}
        />
        <span>
          Acepto los{" "}
          {TERMS_URL ? (
            <a
              href={TERMS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-brand-primary hover:text-brand-hover"
            >
              términos y condiciones
            </a>
          ) : (
            "términos y condiciones"
          )}{" "}
          de {BRAND_NAME}
        </span>
      </label>

      {state.errors.length > 0 && <AuthNotice tone="danger">{state.errors[0]}</AuthNotice>}

      <Button type="submit" size="lg" fullWidth loading={isPending} disabled={!acceptTerms}>
        {isPending ? "Creando tu cuenta..." : "Crear mi cuenta"}
      </Button>
    </form>
  );
}
