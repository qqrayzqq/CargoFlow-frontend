"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { useMutation, useLazyQuery } from "@apollo/client/react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { CREATE_SHIPMENT } from "@/graphql/mutations";
import { SEARCH_ADDRESSES } from "@/graphql/queries";
import { CreateShipmentInput, AddressInput, CreateParcelInput, Address } from "@/types";
import { Plus, Trash2, AlertTriangle, ChevronRight, ChevronLeft, Search, Check } from "lucide-react";
import { countries } from "countries-list";

// ── Address autocomplete ─────────────────────────────────────────────────────

function AddressAutocomplete({
  label,
  onSelect,
}: {
  label: string;
  onSelect: (addr: AddressInput) => void;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [searchAddresses, { data, loading }] = useLazyQuery<{ searchAddresses: (Address)[] }>(
    SEARCH_ADDRESSES,
    { fetchPolicy: "network-only" }
  );

  const results = data?.searchAddresses ?? [];

  const handleChange = (v: string) => {
    setQuery(v);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (v.length >= 2) {
      debounceRef.current = setTimeout(() => {
        searchAddresses({ variables: { query: v } });
        setOpen(true);
      }, 300);
    } else {
      setOpen(false);
    }
  };

  const handleSelect = (addr: Address) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, latitude, longitude, __typename, ...rest } = addr as Address & { __typename?: string };
    onSelect(rest as AddressInput);
    setQuery(`${addr.street} ${addr.buildingNumber}, ${addr.city}`);
    setOpen(false);
  };

  // close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <label className="mb-1.5 block text-[13px] font-medium text-foreground">{label}</label>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          value={query}
          onChange={e => handleChange(e.target.value)}
          placeholder="Search address database…"
          className="w-full rounded border border-input bg-input/30 py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-colors focus:border-[oklch(0.66_0.175_192)] focus:ring-1 focus:ring-[oklch(0.66_0.175_192)]"
          onFocus={() => results.length > 0 && setOpen(true)}
        />
      </div>
      {open && (
        <div className="dropdown-in absolute z-50 mt-1 w-full overflow-hidden rounded border border-border bg-popover shadow-lg">
          {loading && (
            <div className="px-4 py-3 text-sm text-muted-foreground">Searching…</div>
          )}
          {!loading && results.length === 0 && (
            <div className="px-4 py-3 text-sm text-muted-foreground">No addresses found</div>
          )}
          {results.map(addr => (
            <button
              key={addr.id}
              type="button"
              onMouseDown={() => handleSelect(addr)}
              className="flex w-full flex-col items-start px-4 py-2.5 text-left transition-colors hover:bg-accent"
            >
              <span className="text-sm font-medium text-foreground">
                {addr.street} {addr.buildingNumber}
              </span>
              <span className="text-xs text-muted-foreground">
                {addr.city}, {addr.zip}, {addr.country}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Country combobox ─────────────────────────────────────────────────────────

function CountryCombobox({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (iso2: string) => void;
  error?: string;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const countryList = useMemo(() =>
    Object.entries(countries)
      .map(([iso2, c]) => ({ iso2, name: c.name }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    []
  );

  const displayName = value ? (countryList.find(c => c.iso2 === value)?.name ?? value) : "";

  const filtered = query.trim()
    ? countryList.filter(c => c.name.toLowerCase().includes(query.toLowerCase()))
    : countryList;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <label className="mb-1 block text-[13px] font-medium text-foreground">Country</label>
      <input
        type="text"
        value={open ? query : displayName}
        onChange={e => setQuery(e.target.value)}
        onFocus={() => { setOpen(true); setQuery(""); }}
        placeholder="Search country…"
        className={`w-full rounded border bg-input/30 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-colors focus:border-[oklch(0.66_0.175_192)] focus:ring-1 focus:ring-[oklch(0.66_0.175_192)] ${error ? "border-[oklch(0.58_0.22_27)]" : "border-input"}`}
        autoComplete="off"
      />
      {error && <p className="mt-0.5 text-xs text-[oklch(0.68_0.18_27)]">{error}</p>}
      {open && (
        <div className="dropdown-in absolute z-50 mt-1 max-h-52 w-full overflow-y-auto rounded border border-border bg-popover shadow-lg">
          {filtered.length === 0 ? (
            <div className="px-3 py-2.5 text-sm text-muted-foreground">No countries found</div>
          ) : (
            filtered.map(c => (
              <button
                key={c.iso2}
                type="button"
                onMouseDown={() => {
                  onChange(c.iso2);
                  setQuery("");
                  setOpen(false);
                }}
                className="flex w-full items-center justify-between px-3 py-2 text-left text-sm transition-colors hover:bg-accent"
              >
                <span className="text-foreground">{c.name}</span>
                {value === c.iso2 && <Check className="h-3.5 w-3.5 shrink-0 text-[oklch(0.38_0.162_192)] dark:text-[oklch(0.66_0.175_192)]" />}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

// ── Address form ─────────────────────────────────────────────────────────────

type AddressErrors = Partial<Record<keyof AddressInput, string>>;

function AddressForm({
  data,
  errors,
  onChange,
  onAutocomplete,
  label,
}: {
  data: AddressInput;
  errors: AddressErrors;
  onChange: (field: keyof AddressInput, value: string) => void;
  onAutocomplete: (addr: AddressInput) => void;
  label: string;
}) {
  const inputClass = (err?: string) =>
    `w-full rounded border bg-input/30 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-colors focus:border-[oklch(0.66_0.175_192)] focus:ring-1 focus:ring-[oklch(0.66_0.175_192)] ${err ? "border-[oklch(0.58_0.22_27)]" : "border-input"}`;

  const field = (id: keyof AddressInput, lbl: string, placeholder = "") => (
    <div>
      <label htmlFor={id} className="mb-1 block text-[13px] font-medium text-foreground">{lbl}</label>
      <input
        id={id}
        type="text"
        value={(data[id] as string) ?? ""}
        onChange={e => onChange(id, e.target.value)}
        placeholder={placeholder}
        className={inputClass(errors[id])}
      />
      {errors[id] && <p className="mt-0.5 text-xs text-[oklch(0.68_0.18_27)]">{errors[id]}</p>}
    </div>
  );

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-foreground">{label}</h3>
      <AddressAutocomplete label="Quick-fill from saved address" onSelect={onAutocomplete} />
      <div className="grid grid-cols-2 gap-3">
        <CountryCombobox
          value={data.country}
          onChange={v => onChange("country", v)}
          error={errors.country}
        />
        {field("city", "City", "Prague")}
      </div>
      <div className="grid grid-cols-3 gap-3">
        {field("zip", "ZIP", "110 00")}
        <div className="col-span-2">{field("street", "Street", "Václavské náměstí")}</div>
      </div>
      {field("buildingNumber", "Building", "1")}
    </div>
  );
}

// ── Parcel form ──────────────────────────────────────────────────────────────

function ParcelForm({
  parcel,
  index,
  onChange,
  onRemove,
  showRemove,
}: {
  parcel: CreateParcelInput;
  index: number;
  onChange: <K extends keyof CreateParcelInput>(k: K, v: CreateParcelInput[K]) => void;
  onRemove: () => void;
  showRemove: boolean;
}) {
  const numInput = (k: "weight" | "width" | "height" | "length", label: string, unit: string) => (
    <div>
      <label className="mb-1 block text-[13px] font-medium text-foreground">
        {label} <span className="text-muted-foreground">({unit})</span>
      </label>
      <input
        type="number"
        min="0.01"
        step="0.01"
        value={parcel[k]}
        onChange={e => onChange(k, parseFloat(e.target.value) || 0)}
        className="w-full rounded border border-input bg-input/30 px-3 py-2 text-sm text-foreground outline-none transition-colors focus:border-[oklch(0.66_0.175_192)] focus:ring-1 focus:ring-[oklch(0.66_0.175_192)]"
      />
    </div>
  );

  return (
    <div className="rounded-lg border border-border bg-muted/20 p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-[13px] font-semibold text-foreground">Parcel #{index + 1}</span>
        {showRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          {numInput("weight", "Weight", "kg")}
          <div>
            <label className="mb-1 block text-[13px] font-medium text-foreground">Description</label>
            <input
              type="text"
              value={parcel.description ?? ""}
              onChange={e => onChange("description", e.target.value)}
              placeholder="Electronics, documents…"
              className="w-full rounded border border-input bg-input/30 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-colors focus:border-[oklch(0.66_0.175_192)] focus:ring-1 focus:ring-[oklch(0.66_0.175_192)]"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {numInput("width", "Width", "cm")}
          {numInput("height", "Height", "cm")}
          {numInput("length", "Length", "cm")}
        </div>

        <label className="flex cursor-pointer items-center gap-2.5">
          <div
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors"
            style={{
              background: parcel.isFragile ? "var(--teal-btn)" : "transparent",
              borderColor: parcel.isFragile ? "var(--teal-btn)" : "oklch(0.32 0.006 240)",
            }}
            onClick={() => onChange("isFragile", !parcel.isFragile)}
          >
            {parcel.isFragile && <Check className="h-3.5 w-3.5 text-[oklch(0.10_0.006_240)]" />}
          </div>
          <span className="flex items-center gap-1 text-sm text-foreground">
            Fragile cargo
            <AlertTriangle className="h-3.5 w-3.5 text-[oklch(0.76_0.14_75)]" />
          </span>
        </label>
      </div>
    </div>
  );
}

// ── Steps indicator ──────────────────────────────────────────────────────────

const STEPS = ["Origin", "Destination", "Parcels", "Review"];

function StepIndicator({ current }: { current: number }) {
  return (
    <div className="flex items-center gap-0">
      {STEPS.map((name, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <div key={name} className="flex items-center">
            <div className="flex items-center gap-2">
              <div
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors"
                style={{
                  background: active
                    ? "var(--teal-btn)"
                    : done
                    ? "var(--teal-surface)"
                    : "var(--muted)",
                  color: active
                    ? "var(--teal-btn-fg)"
                    : done
                    ? "var(--teal-surface-fg)"
                    : "var(--muted-foreground)",
                }}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </div>
              <span
                className="text-[13px] font-medium"
                style={{
                  color: active
                    ? "var(--foreground)"
                    : done
                    ? "var(--teal-accent)"
                    : "var(--muted-foreground)",
                }}
              >
                {name}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className="mx-3 h-px flex-1 min-w-[24px]"
                style={{ background: done ? "var(--teal-accent)" : "var(--border)" }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Main page ────────────────────────────────────────────────────────────────

const emptyAddress = (): AddressInput => ({ country: "", city: "", zip: "", street: "", buildingNumber: "" });
const emptyParcel = (): CreateParcelInput => ({ weight: 1, width: 20, height: 20, length: 20, isFragile: false, description: "" });

function validateAddress(addr: AddressInput): AddressErrors {
  const errs: AddressErrors = {};
  const hasCyrillic = (v: string) => /[а-яёА-ЯЁ]/.test(v);
  if (!addr.country.trim()) errs.country = "Required";
  if (!addr.city.trim()) {
    errs.city = "Required";
  } else if (hasCyrillic(addr.city)) {
    errs.city = "Latin characters only";
  } else if (/\d/.test(addr.city)) {
    errs.city = "City must not contain numbers";
  }
  if (!addr.zip.trim()) {
    errs.zip = "Required";
  } else if (hasCyrillic(addr.zip)) {
    errs.zip = "Latin characters only";
  }
  if (!addr.street.trim()) {
    errs.street = "Required";
  } else if (hasCyrillic(addr.street)) {
    errs.street = "Latin characters only";
  } else if (/\d/.test(addr.street)) {
    errs.street = "Street name must not contain numbers — put the building number in the field below";
  }
  if (!addr.buildingNumber.trim()) {
    errs.buildingNumber = "Required";
  } else if (hasCyrillic(addr.buildingNumber)) {
    errs.buildingNumber = "Latin characters only";
  }
  return errs;
}

export default function NewShipmentPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);

  const [fromAddress, setFromAddress] = useState<AddressInput>(emptyAddress());
  const [toAddress, setToAddress] = useState<AddressInput>(emptyAddress());
  const [fromErrors, setFromErrors] = useState<AddressErrors>({});
  const [toErrors, setToErrors] = useState<AddressErrors>({});
  const [parcels, setParcels] = useState<CreateParcelInput[]>([emptyParcel()]);

  const [createShipment, { loading }] = useMutation<{ createShipment: { id: string } }, { input: CreateShipmentInput }>(
    CREATE_SHIPMENT,
    {
      onCompleted: d => {
        toast.success("Shipment created!");
        router.push(`/shipments/${d.createShipment.id}`);
      },
      onError: e => toast.error(e.message || "Failed to create shipment"),
    }
  );

  const getFieldError = (field: keyof AddressInput, value: string): string | undefined => {
    if (!value.trim()) return "Required";
    if (/[а-яёА-ЯЁ]/.test(value)) return "Latin characters only";
    if ((field === "city" || field === "street") && /\d/.test(value))
      return field === "street"
        ? "Street name cannot contain numbers — use the Building field for the number"
        : "City name cannot contain numbers";
    return undefined;
  };

  const handleAddressChange = (type: "from" | "to", field: keyof AddressInput, value: string) => {
    if (type === "from") {
      setFromAddress(p => ({ ...p, [field]: value }));
      setFromErrors(p => ({ ...p, [field]: getFieldError(field, value) }));
    } else {
      setToAddress(p => ({ ...p, [field]: value }));
      setToErrors(p => ({ ...p, [field]: getFieldError(field, value) }));
    }
  };

  const handleAutocomplete = (type: "from" | "to", addr: AddressInput) => {
    if (type === "from") { setFromAddress(addr); setFromErrors({}); }
    else { setToAddress(addr); setToErrors({}); }
    toast.success("Address filled");
  };

  const goNext = () => {
    if (step === 0) {
      const errs = validateAddress(fromAddress);
      setFromErrors(errs);
      if (Object.keys(errs).length) return;
    }
    if (step === 1) {
      const errs = validateAddress(toAddress);
      setToErrors(errs);
      if (Object.keys(errs).length) return;
    }
    setStep(s => s + 1);
  };

  const handleSubmit = () => {
    const strip = (obj: object) =>
      JSON.parse(JSON.stringify(obj), (k, v) => (k === "__typename" ? undefined : v));

    createShipment({
      variables: {
        input: {
          fromAddress: strip(fromAddress),
          toAddress: strip(toAddress),
          parcels: parcels.map(p => ({
            weight: Number(p.weight),
            width: Number(p.width),
            height: Number(p.height),
            length: Number(p.length),
            isFragile: p.isFragile,
            description: p.description || undefined,
          })),
        },
      },
    });
  };

  const NavButtons = ({ onNext, nextLabel = "Next" }: { onNext?: () => void; nextLabel?: string }) => (
    <div className="flex justify-between pt-4">
      <button
        type="button"
        onClick={() => setStep(s => s - 1)}
        disabled={step === 0}
        className="flex items-center gap-1 rounded border border-border px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
      >
        <ChevronLeft className="h-4 w-4" /> Back
      </button>
      <button
        type="button"
        onClick={onNext ?? goNext}
        disabled={loading}
        className="btn-teal flex items-center gap-1 rounded px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-50"
        style={{ background: "var(--teal-btn)", color: "var(--teal-btn-fg)" }}
      >
        {nextLabel} <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">New Shipment</h1>
        <p className="text-sm text-muted-foreground">Register a new cargo shipment</p>
      </div>

      {/* Steps */}
      <div className="overflow-x-auto">
        <StepIndicator current={step} />
      </div>

      {/* Content */}
      <div className="rounded-lg border border-border bg-card p-6">
        {/* Step 0: Origin */}
        {step === 0 && (
          <>
            <AddressForm
              label="Origin Address"
              data={fromAddress}
              errors={fromErrors}
              onChange={(f, v) => handleAddressChange("from", f, v)}
              onAutocomplete={a => handleAutocomplete("from", a)}
            />
            <NavButtons />
          </>
        )}

        {/* Step 1: Destination */}
        {step === 1 && (
          <>
            <AddressForm
              label="Destination Address"
              data={toAddress}
              errors={toErrors}
              onChange={(f, v) => handleAddressChange("to", f, v)}
              onAutocomplete={a => handleAutocomplete("to", a)}
            />
            <NavButtons />
          </>
        )}

        {/* Step 2: Parcels */}
        {step === 2 && (
          <>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">Parcels</h3>
              <button
                type="button"
                onClick={() => setParcels(p => [...p, emptyParcel()])}
                className="flex items-center gap-1.5 rounded border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <Plus className="h-3.5 w-3.5" /> Add parcel
              </button>
            </div>
            <div className="space-y-3">
              {parcels.map((p, i) => (
                <ParcelForm
                  key={i}
                  parcel={p}
                  index={i}
                  onChange={(k, v) => {
                    const next = [...parcels];
                    next[i] = { ...next[i], [k]: v };
                    setParcels(next);
                  }}
                  onRemove={() => setParcels(parcels.filter((_, j) => j !== i))}
                  showRemove={parcels.length > 1}
                />
              ))}
            </div>
            <NavButtons />
          </>
        )}

        {/* Step 3: Review */}
        {step === 3 && (
          <>
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">From</p>
                  <p className="text-sm text-foreground">{fromAddress.street} {fromAddress.buildingNumber}</p>
                  <p className="text-sm text-muted-foreground">{fromAddress.city}, {fromAddress.zip}</p>
                  <p className="text-sm text-muted-foreground">{fromAddress.country}</p>
                </div>
                <div>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">To</p>
                  <p className="text-sm text-foreground">{toAddress.street} {toAddress.buildingNumber}</p>
                  <p className="text-sm text-muted-foreground">{toAddress.city}, {toAddress.zip}</p>
                  <p className="text-sm text-muted-foreground">{toAddress.country}</p>
                </div>
              </div>

              <div className="border-t border-border pt-4">
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                  Parcels ({parcels.length})
                </p>
                <div className="space-y-2">
                  {parcels.map((p, i) => (
                    <div key={i} className="flex items-center justify-between rounded bg-muted/40 px-3 py-2.5 text-sm">
                      <span className="text-foreground">
                        #{i + 1} · {p.weight}kg · {p.width}×{p.height}×{p.length}cm
                        {p.description ? ` · ${p.description}` : ""}
                      </span>
                      {p.isFragile && (
                        <span className="flex items-center gap-1 text-xs text-[oklch(0.76_0.14_75)]">
                          <AlertTriangle className="h-3.5 w-3.5" /> Fragile
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-between pt-6">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="flex items-center gap-1 rounded border border-border px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <ChevronLeft className="h-4 w-4" /> Back
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="btn-teal rounded px-6 py-2 text-sm font-semibold transition-colors disabled:opacity-50"
                style={{ background: "var(--teal-btn)", color: "var(--teal-btn-fg)" }}
              >
                {loading ? "Creating…" : "Confirm & Create"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
