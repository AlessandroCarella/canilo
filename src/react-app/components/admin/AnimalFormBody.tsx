import { SectionCard } from "../ui";
import { Pill } from "./DogFormComponents";
import { Toggle } from "./Toggle";
import { TagChipPicker } from "./TagChipPicker";
import type { DogFormState, SetField } from "./DogFormComponents";

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "0.55rem 0.75rem",
  borderRadius: "0.5rem",
  border: "1px solid #d1d5db",
  fontSize: "0.9rem",
  boxSizing: "border-box" as const,
  outline: "none",
  color: "var(--color-admin)",
};

function fieldLabel(text: string, required?: boolean): React.ReactNode {
  return (
    <p
      style={{
        fontSize: "0.8rem",
        fontWeight: 600,
        color: "var(--color-text-muted)",
        textTransform: "uppercase" as const,
        letterSpacing: "0.04em",
        margin: "0 0 0.4rem",
      }}
    >
      {text}
      {required && <span style={{ color: "var(--color-danger)", marginLeft: "0.2rem" }}>*</span>}
    </p>
  );
}

interface AnimalFormBodyProps extends DogFormState {
  setField: SetField;
  errors: Record<string, string>;
  namePlaceholder?: string;
  breedPlaceholder?: string;
}

/** Renders the shared form sections: tipo, info base, salute, personalità, descrizione, data arrivo. */
export function AnimalFormBody({
  animalType, name, breed, ageYears, ageMonths, sex, size, ageCategory,
  isVaccinated, isSterilized, isMicrochipped, selectedTags, customTags, customTag,
  description, arrivalDate,
  setField,
  errors,
  namePlaceholder = "Es. Fido",
  breedPlaceholder = "Es. Labrador",
}: AnimalFormBodyProps) {
  function handleToggleTag(tag: string) {
    setField("selectedTags", selectedTags.includes(tag) ? selectedTags.filter((t: string) => t !== tag) : [...selectedTags, tag]);
  }

  function handleAddCustomTag() {
    const trimmed = customTag.trim();
    if (!trimmed || customTags.includes(trimmed) || selectedTags.includes(trimmed)) return;
    setField("customTags", [...customTags, trimmed]);
    setField("customTag", "");
  }

  function handleRemoveCustomTag(tag: string) {
    setField("customTags", customTags.filter((t: string) => t !== tag));
  }

  return (
    <>
      <SectionCard title="Tipo di animale">
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <Pill active={animalType === "cane"} onClick={() => setField("animalType", "cane")}>Cane</Pill>
          <Pill active={animalType === "gatto"} onClick={() => setField("animalType", "gatto")}>Gatto</Pill>
        </div>
      </SectionCard>

      <SectionCard title="Informazioni base">
        <div style={{ marginBottom: "1rem" }}>
          {fieldLabel("Nome", true)}
          <input
            type="text"
            value={name}
            onChange={(e) => setField("name", e.target.value)}
            placeholder={namePlaceholder}
            style={{ ...inputStyle, borderColor: errors.name ? "var(--color-danger)" : "var(--color-border-strong)" }}
          />
          {errors.name && (
            <p style={{ color: "var(--color-danger)", fontSize: "0.8rem", margin: "0.25rem 0 0" }}>{errors.name}</p>
          )}
        </div>

        <div style={{ marginBottom: "1rem" }}>
          {fieldLabel("Razza")}
          <input
            type="text"
            value={breed}
            onChange={(e) => setField("breed", e.target.value)}
            placeholder={breedPlaceholder}
            style={inputStyle}
          />
        </div>

        <div style={{ display: "flex", gap: "1rem", marginBottom: "1rem" }}>
          <div style={{ flex: 1 }}>
            {fieldLabel("Anni")}
            <input type="number" min={0} max={30} value={ageYears}
              onChange={(e) => setField("ageYears", Number(e.target.value))} style={inputStyle} />
          </div>
          <div style={{ flex: 1 }}>
            {fieldLabel("Mesi")}
            <input type="number" min={0} max={11} value={ageMonths}
              onChange={(e) => setField("ageMonths", Number(e.target.value))} style={inputStyle} />
          </div>
        </div>

        <div style={{ marginBottom: "1rem" }}>
          {fieldLabel("Sesso")}
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <Pill active={sex === "M"} onClick={() => setField("sex", "M")}>♂ Maschio</Pill>
            <Pill active={sex === "F"} onClick={() => setField("sex", "F")}>♀ Femmina</Pill>
          </div>
        </div>

        <div style={{ marginBottom: "1rem" }}>
          {fieldLabel("Taglia")}
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <Pill active={size === "piccolo"} onClick={() => setField("size", "piccolo")}>Piccolo</Pill>
            <Pill active={size === "medio"} onClick={() => setField("size", "medio")}>Medio</Pill>
            <Pill active={size === "grande"} onClick={() => setField("size", "grande")}>Grande</Pill>
          </div>
        </div>

        <div>
          {fieldLabel("Fascia d'età")}
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <Pill active={ageCategory === "cucciolo"} onClick={() => setField("ageCategory", "cucciolo")}>Cucciolo</Pill>
            <Pill active={ageCategory === "adulto"} onClick={() => setField("ageCategory", "adulto")}>Adulto</Pill>
            <Pill active={ageCategory === "anziano"} onClick={() => setField("ageCategory", "anziano")}>Anziano</Pill>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Salute">
        <div style={{ display: "flex", flexDirection: "column" as const, gap: "0.85rem" }}>
          <Toggle value={isVaccinated} onChange={(v) => setField("isVaccinated", v)} label="Vaccinato" />
          <Toggle value={isSterilized} onChange={(v) => setField("isSterilized", v)} label="Sterilizzato" />
          <Toggle value={isMicrochipped} onChange={(v) => setField("isMicrochipped", v)} label="Microchippato" />
        </div>
      </SectionCard>

      <SectionCard title="Personalità">
        <TagChipPicker
          selected={selectedTags}
          onToggle={handleToggleTag}
          customTag={customTag}
          onCustomTagChange={(v) => setField("customTag", v)}
          onAddCustom={handleAddCustomTag}
          onRemoveCustom={handleRemoveCustomTag}
          customTags={customTags}
        />
      </SectionCard>

      <SectionCard title="Descrizione">
        <textarea
          value={description}
          onChange={(e) => setField("description", e.target.value)}
          placeholder="Descrivi il carattere, la storia e le esigenze del cane…"
          rows={5}
          style={{ ...inputStyle, resize: "vertical" as const, fontFamily: "inherit", lineHeight: 1.6 }}
        />
      </SectionCard>

      <SectionCard title="Data arrivo">
        <input
          type="date"
          value={arrivalDate}
          onChange={(e) => setField("arrivalDate", e.target.value)}
          style={{ ...inputStyle, maxWidth: "220px" }}
        />
      </SectionCard>
    </>
  );
}

/** @deprecated Use AnimalFormBody */
export const DogFormBody = AnimalFormBody;
