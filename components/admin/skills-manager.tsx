"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Code2, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import type { Skill } from "@/lib/types";
import { SKILL_ICON_OPTIONS, type SkillIconKey } from "@/lib/skill-icon-options";
import { getSkillIconComponent } from "@/components/shared/skill-icon";

type FormState = {
  name: string;
  category: string;
  icon_key: SkillIconKey | "";
  display_order: string;
};

const empty: FormState = { name: "", category: "Frontend", icon_key: "", display_order: "0" };

export function SkillsManager() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [form, setForm] = useState<FormState>(empty);
  const [editing, setEditing] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/skills", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal memuat skills.");
      setSkills(data.skills || []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Gagal memuat skills.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  function startEdit(skill: Skill) {
    setEditing(skill.id);
    setForm({
      name: skill.name,
      category: skill.category,
      icon_key: (skill.icon_key as SkillIconKey | null) ?? "",
      display_order: String(skill.display_order),
    });
    setNotice("");
    setError("");
  }

  function reset() {
    setEditing(null);
    setForm(empty);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(
        editing ? `/api/admin/skills/${editing}` : "/api/admin/skills",
        {
          method: editing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...form,
            icon_key: form.icon_key || null,
            display_order: Number(form.display_order),
          }),
        },
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal menyimpan skill.");
      reset();
      setNotice("Skill berhasil disimpan.");
      await load();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Gagal menyimpan.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: number) {
    if (!window.confirm("Hapus skill ini dari portfolio?")) return;
    try {
      const response = await fetch(`/api/admin/skills/${id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal menghapus skill.");
      setNotice("Skill dihapus.");
      await load();
      if (editing === id) reset();
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : "Gagal menghapus skill.");
    }
  }

  const SelectedIcon = getSkillIconComponent(form.icon_key) ?? Code2;

  return (
    <div className="admin-dashboard-grid">
      <form className="admin-panel" onSubmit={save}>
        <h2>{editing ? "Edit skill" : "Add a skill"}</h2>
        <p className="admin-panel-subtitle">
          Atur nama teknologi, kategori, ikon yang tampil di website publik, dan urutan tampil.
        </p>

        <div className="admin-form-grid" style={{ marginTop: 18 }}>
          <div className="admin-field full">
            <label htmlFor="skill-name">Skill name</label>
            <input
              id="skill-name"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              required
              maxLength={100}
              placeholder="React"
            />
          </div>

          <div className="admin-field">
            <label htmlFor="skill-category">Category</label>
            <input
              id="skill-category"
              value={form.category}
              onChange={(event) => setForm({ ...form, category: event.target.value })}
              maxLength={80}
              placeholder="Frontend"
            />
          </div>

          <div className="admin-field">
            <label htmlFor="skill-order">Display order</label>
            <input
              id="skill-order"
              type="number"
              value={form.display_order}
              onChange={(event) => setForm({ ...form, display_order: event.target.value })}
            />
          </div>

          <div className="admin-field full">
            <label>Technology icon</label>
            <div className="skill-icon-picker-preview" aria-live="polite">
              <span className="skill-icon-picker-preview-mark"><SelectedIcon size={21} strokeWidth={1.8} /></span>
              <span>
                <strong>{SKILL_ICON_OPTIONS.find((option) => option.value === form.icon_key)?.label ?? "Automatic icon"}</strong>
                <small>{form.icon_key ? "Ikon ini akan ditampilkan di website publik." : "Ikon dipilih otomatis berdasarkan nama/kategori skill."}</small>
              </span>
            </div>
            <div className="skill-icon-picker" role="group" aria-label="Pilih ikon teknologi">
              <button
                type="button"
                className={`skill-icon-choice skill-icon-choice-auto${form.icon_key === "" ? " is-selected" : ""}`}
                onClick={() => setForm({ ...form, icon_key: "" })}
                aria-pressed={form.icon_key === ""}
              >
                <Code2 size={18} />
                <span>Auto</span>
              </button>
              {SKILL_ICON_OPTIONS.map((option) => {
                const Icon = getSkillIconComponent(option.value) ?? Code2;
                const selected = form.icon_key === option.value;
                return (
                  <button
                    type="button"
                    key={option.value}
                    className={`skill-icon-choice${selected ? " is-selected" : ""}`}
                    onClick={() => setForm({ ...form, icon_key: option.value })}
                    aria-pressed={selected}
                    title={option.label}
                  >
                    <Icon size={19} strokeWidth={1.8} />
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>
            <p className="admin-field-hint">
              Pilih ikon yang sesuai dengan teknologi. Pilihan Auto tetap tersedia untuk pemetaan otomatis.
            </p>
          </div>
        </div>

        {error ? <p className="admin-error">{error}</p> : null}
        {notice ? <p className="admin-toast">{notice}</p> : null}

        <div className="admin-form-actions">
          <button className="admin-btn admin-btn-primary" disabled={saving}>
            {editing ? <Save size={14} /> : <Plus size={14} />}
            {saving ? "Saving..." : editing ? "Update skill" : "Add skill"}
          </button>
          {editing ? (
            <button type="button" className="admin-btn admin-btn-secondary" onClick={reset}>
              <X size={14} /> Cancel
            </button>
          ) : null}
        </div>
      </form>

      <section className="admin-panel">
        <h2>Current skills <span style={{ color: "#98a3b3", fontWeight: 500 }}>({skills.length})</span></h2>
        <p className="admin-panel-subtitle">Items shown on the public Skills section.</p>
        {loading ? (
          <p className="admin-panel-subtitle" style={{ marginTop: 20 }}>Loading...</p>
        ) : (
          <div className="admin-list">
            {skills.map((skill) => {
              const selectedOption = SKILL_ICON_OPTIONS.find((option) => option.value === skill.icon_key);
              const Icon = getSkillIconComponent(skill.icon_key) ?? Code2;
              return (
                <div className="admin-list-item" key={skill.id}>
                  <div className="skill-admin-list-main">
                    <span className="skill-admin-list-icon" aria-hidden="true">
                      {Icon ? <Icon size={17} /> : <Code2 size={17} />}
                    </span>
                    <span className="skill-admin-list-copy">
                      <strong>{skill.name}</strong>
                      <span>{skill.category} · {selectedOption?.label ?? "Auto icon"} · order {skill.display_order}</span>
                    </span>
                  </div>
                  <div className="admin-list-actions">
                    <button type="button" className="admin-icon-btn" onClick={() => startEdit(skill)} aria-label={`Edit ${skill.name}`}><Pencil size={14} /></button>
                    <button type="button" className="admin-icon-btn danger" onClick={() => void remove(skill.id)} aria-label={`Delete ${skill.name}`}><Trash2 size={14} /></button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
