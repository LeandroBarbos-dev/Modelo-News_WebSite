"use client";

import { useRef, useState } from "react";
import { Check, Save, Upload } from "lucide-react";
import { HeaderStyle, HomeLayout, ModerationMode, SiteConfig } from "@/types/news";

interface SiteSettingsPanelProps {
  initialConfig: Omit<SiteConfig, "adminPassword">;
  onSaved: (updated: Omit<SiteConfig, "adminPassword">) => void;
}

const ACCENT_PRESETS = [
  { label: "Vermelho Editorial", value: "#b91c1c" },
  { label: "Azul Jornal", value: "#1d4ed8" },
  { label: "Verde Economia", value: "#047857" },
  { label: "Roxo Cultura", value: "#7c3aed" },
  { label: "Preto Clássico", value: "#0f172a" },
];

export function SiteSettingsPanel({
  initialConfig,
  onSaved,
}: SiteSettingsPanelProps) {
  const [form, setForm] = useState(initialConfig);
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState("");
  const logoFileRef = useRef<HTMLInputElement>(null);

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const body = new FormData();
    body.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body });
    if (res.ok) {
      const data = (await res.json()) as { url: string };
      setForm((f) => ({ ...f, logoImage: data.url }));
    }
    e.target.value = "";
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSavedNotice(false);

    try {
      const payload: Partial<SiteConfig> = { ...form };
      if (newPassword.trim().length > 0) {
        if (newPassword.trim().length < 4) {
          setError("A nova senha deve ter pelo menos 4 caracteres.");
          setSaving(false);
          return;
        }
        payload.adminPassword = newPassword.trim();
      }

      const res = await fetch("/api/config", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error || "Erro ao salvar configurações.");
        setSaving(false);
        return;
      }

      const updated = (await res.json()) as Omit<SiteConfig, "adminPassword">;
      onSaved(updated);
      setNewPassword("");
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } catch {
      setError("Erro de conexão.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-xl border border-stone-200">
        <div>
          <h2 className="font-serif-editorial text-xl font-bold text-stone-900">
            Personalização do Site
          </h2>
          <p className="text-xs text-stone-500">
            Configure nome, cores, layout da página inicial, cabeçalho e rodapé.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white disabled:opacity-60"
          style={{ backgroundColor: form.accentColor }}
        >
          {savedNotice ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          {saving ? "Salvando..." : savedNotice ? "Alterações Salvas!" : "Salvar Configurações"}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Identidade */}
        <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-4">
          <h3 className="font-bold text-sm text-stone-900 border-b border-stone-100 pb-2">
            Identidade do Portal
          </h3>

          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1">
              Nome do Site
            </label>
            <input
              type="text"
              value={form.siteName}
              onChange={(e) => setForm({ ...form, siteName: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1">
              Texto da Logo (quando não há imagem)
            </label>
            <input
              type="text"
              value={form.logoText}
              onChange={(e) => setForm({ ...form, logoText: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1">
              Logo em Imagem (opcional)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={form.logoImage ?? ""}
                onChange={(e) => setForm({ ...form, logoImage: e.target.value })}
                placeholder="URL ou envie um arquivo"
                className="flex-1 px-3 py-2 rounded-lg border border-stone-300 text-xs"
              />
              <input
                ref={logoFileRef}
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => logoFileRef.current?.click()}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-stone-300 text-xs font-semibold hover:bg-stone-50"
              >
                <Upload className="w-3.5 h-3.5" />
                Enviar
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1">
              Slogan / Descrição
            </label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm"
            />
          </div>
        </div>

        {/* Visual e Layout */}
        <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-4">
          <h3 className="font-bold text-sm text-stone-900 border-b border-stone-100 pb-2">
            Aparência & Layout da Capa
          </h3>

          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-2">
              Cor Principal
            </label>
            <div className="flex flex-wrap items-center gap-2">
              {ACCENT_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => setForm({ ...form, accentColor: preset.value })}
                  aria-label={`Cor principal: ${preset.label}`}
                  title={preset.label}
                  className={`w-8 h-8 rounded-full border-2 transition-transform ${
                    form.accentColor === preset.value
                      ? "border-stone-900 scale-110"
                      : "border-transparent"
                  }`}
                  style={{ backgroundColor: preset.value }}
                />
              ))}
              <input
                type="color"
                value={form.accentColor}
                onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
                className="w-9 h-8 rounded cursor-pointer border border-stone-300"
                title="Cor personalizada"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                Estilo do Cabeçalho
              </label>
              <select
                value={form.headerStyle}
                onChange={(e) =>
                  setForm({ ...form, headerStyle: e.target.value as HeaderStyle })
                }
                className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white"
              >
                <option value="classic">Clássico Editorial (Centralizado)</option>
                <option value="modern">Moderno Compacto (Barra fixa)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                Layout dos Destaques
              </label>
              <select
                value={form.homeLayout}
                onChange={(e) =>
                  setForm({ ...form, homeLayout: e.target.value as HomeLayout })
                }
                className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white"
              >
                <option value="editorial">Editorial (3 Colunas)</option>
                <option value="grid">Grade Compacta (4 Colunas)</option>
                <option value="magazine">Revista (1 Grande + Lista)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                Título da Seção Destaques
              </label>
              <input
                type="text"
                value={form.featuredSectionTitle}
                onChange={(e) =>
                  setForm({ ...form, featuredSectionTitle: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                Título de Últimas Notícias
              </label>
              <input
                type="text"
                value={form.latestSectionTitle}
                onChange={(e) =>
                  setForm({ ...form, latestSectionTitle: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                Máx. de Destaques na Capa
              </label>
              <input
                type="number"
                min={1}
                max={8}
                value={form.maxFeaturedCount}
                onChange={(e) =>
                  setForm({
                    ...form,
                    maxFeaturedCount: Number(e.target.value) || 4,
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                Moderação de Comentários
              </label>
              <select
                value={form.moderationMode ?? "auto"}
                onChange={(e) =>
                  setForm({
                    ...form,
                    moderationMode: e.target.value as ModerationMode,
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white"
              >
                <option value="auto">Autônoma (filtra spam e retém suspeitos)</option>
                <option value="manual">Manual (todos aguardam aprovação)</option>
                <option value="open">Aberta (publica direto)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Plantão / Ticker */}
        <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-4">
          <h3 className="font-bold text-sm text-stone-900 border-b border-stone-100 pb-2">
            Barra de Plantão (Última Hora)
          </h3>

          <label className="flex items-center gap-2.5 text-sm text-stone-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.showBreakingTicker}
              onChange={(e) =>
                setForm({ ...form, showBreakingTicker: e.target.checked })
              }
              className="rounded border-stone-300"
            />
            <span>Exibir barra de plantão no topo do site</span>
          </label>

          <label className="flex items-center gap-2.5 text-sm text-stone-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.showAdsSimulation ?? true}
              onChange={(e) =>
                setForm({ ...form, showAdsSimulation: e.target.checked })
              }
              className="rounded border-stone-300"
            />
            <span>Exibir simulação de anúncios (Banners / AdSense)</span>
          </label>

          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1">
              Texto do Plantão
            </label>
            <input
              type="text"
              value={form.breakingText}
              onChange={(e) => setForm({ ...form, breakingText: e.target.value })}
              placeholder="Ex: AO VIVO: Acompanhe a cobertura..."
              className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm"
            />
          </div>
        </div>

        {/* Rodapé & Segurança */}
        <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-4">
          <h3 className="font-bold text-sm text-stone-900 border-b border-stone-100 pb-2">
            Rodapé & Segurança do Painel
          </h3>

          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1">
              Texto de Copyright / Rodapé
            </label>
            <input
              type="text"
              value={form.footerText}
              onChange={(e) => setForm({ ...form, footerText: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1">
              E-mail da Redação
            </label>
            <input
              type="email"
              value={form.socialLinks.email ?? ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  socialLinks: { ...form.socialLinks, email: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                Instagram
              </label>
              <input
                type="url"
                value={form.socialLinks.instagram ?? ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    socialLinks: { ...form.socialLinks, instagram: e.target.value },
                  })
                }
                placeholder="https://instagram.com/..."
                className="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                X / Twitter
              </label>
              <input
                type="url"
                value={form.socialLinks.twitter ?? ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    socialLinks: { ...form.socialLinks, twitter: e.target.value },
                  })
                }
                placeholder="https://x.com/..."
                className="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                YouTube
              </label>
              <input
                type="url"
                value={form.socialLinks.youtube ?? ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    socialLinks: { ...form.socialLinks, youtube: e.target.value },
                  })
                }
                placeholder="https://youtube.com/..."
                className="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1">
              Alterar Senha do Dono (deixe vazio para manter)
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Mínimo 4 caracteres"
              className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm"
            />
          </div>
        </div>
      </div>
    </form>
  );
}
