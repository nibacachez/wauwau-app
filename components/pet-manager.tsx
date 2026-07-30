'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export type Pet = {
  carnet_vacunas_url: string | null;
  foto_url: string | null;
  id: string;
  instrucciones_especiales: string | null;
  nivel_energia: string | null;
  nombre: string;
  numero_microchip: string | null;
  raza: string | null;
  sociabilidad_perros: string | null;
  sociabilidad_personas: string | null;
  verificacion_carnet: string | null;
};

type PetManagerProps = {
  initialPets: Pet[];
  userId: string;
};

const emptyForm = {
  nombre: '',
  raza: '',
  nivel_energia: 'media',
  sociabilidad_personas: 'sociable',
  sociabilidad_perros: 'sociable',
  numero_microchip: '',
  instrucciones_especiales: '',
};

const inputClass =
  'h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#2d66bd] focus:bg-white focus:ring-4 focus:ring-blue-100';

export function PetManager({ initialPets, userId }: PetManagerProps) {
  const [pets, setPets] = useState(initialPets);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const refreshPets = async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from('mascotas')
      .select(
        'id, nombre, raza, foto_url, carnet_vacunas_url, instrucciones_especiales, nivel_energia, numero_microchip, sociabilidad_perros, sociabilidad_personas, verificacion_carnet'
      )
      .eq('id_dueno', userId)
      .order('created_at', { ascending: false });

    setPets((data as Pet[] | null) ?? []);
  };

  const updateField = (field: keyof typeof emptyForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const savePet = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (form.nombre.trim().length < 2) {
      setError('Ingresa el nombre de la mascota.');
      return;
    }

    setLoading(true);
    const supabase = createClient();
    let photoUrl: string | null =
      editingId ? pets.find((pet) => pet.id === editingId)?.foto_url ?? null : null;

    if (photoFile) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(photoFile.type)) {
        setLoading(false);
        setError('La foto debe ser JPG, PNG o WebP.');
        return;
      }

      if (photoFile.size > 5 * 1024 * 1024) {
        setLoading(false);
        setError('La foto no puede superar los 5 MB.');
        return;
      }

      const extension = photoFile.name.split('.').pop()?.toLowerCase() || 'jpg';
      const path = `${userId}/${editingId ?? crypto.randomUUID()}-${Date.now()}.${extension}`;
      const { error: uploadError } = await supabase.storage
        .from('mascotas')
        .upload(path, photoFile, { upsert: true });

      if (uploadError) {
        setLoading(false);
        setError('No pudimos subir la foto de la mascota.');
        return;
      }

      photoUrl = supabase.storage.from('mascotas').getPublicUrl(path)
        .data.publicUrl;
    }

    const values = {
      nombre: form.nombre.trim(),
      raza: form.raza.trim() || null,
      nivel_energia: form.nivel_energia,
      sociabilidad_personas: form.sociabilidad_personas,
      sociabilidad_perros: form.sociabilidad_perros,
      numero_microchip: form.numero_microchip.trim() || null,
      instrucciones_especiales:
        form.instrucciones_especiales.trim() || null,
      foto_url: photoUrl,
      id_dueno: userId,
      owner_id: userId,
    };

    const result = editingId
      ? await supabase.from('mascotas').update(values).eq('id', editingId)
      : await supabase.from('mascotas').insert(values);

    setLoading(false);

    if (result.error) {
      setError('No pudimos guardar la mascota. Revisa los datos.');
      return;
    }

    setForm(emptyForm);
    setEditingId(null);
    setPhotoFile(null);
    setSuccess(editingId ? 'Mascota actualizada.' : 'Mascota registrada.');
    await refreshPets();
  };

  const editPet = (pet: Pet) => {
    setEditingId(pet.id);
    setForm({
      nombre: pet.nombre,
      raza: pet.raza ?? '',
      nivel_energia: pet.nivel_energia ?? 'media',
      sociabilidad_personas: pet.sociabilidad_personas ?? 'sociable',
      sociabilidad_perros: pet.sociabilidad_perros ?? 'sociable',
      numero_microchip: pet.numero_microchip ?? '',
      instrucciones_especiales: pet.instrucciones_especiales ?? '',
    });
    setError(null);
    setSuccess(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deletePet = async (pet: Pet) => {
    if (!window.confirm(`¿Eliminar a ${pet.nombre}? Esta acción no se puede deshacer.`)) {
      return;
    }

    setLoading(true);
    const { error: deleteError } = await createClient()
      .from('mascotas')
      .delete()
      .eq('id', pet.id);
    setLoading(false);

    if (deleteError) {
      setError('No pudimos eliminar la mascota.');
      return;
    }

    setSuccess(`${pet.nombre} fue eliminado.`);
    await refreshPets();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <form
        onSubmit={savePet}
        className="h-fit rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm"
      >
        <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#2d66bd]">
          {editingId ? 'Editando mascota' : 'Nueva mascota'}
        </p>
        <h1 className="mt-1 text-2xl font-black text-[#102548]">
          {editingId ? 'Actualiza sus datos' : 'Registra a tu compañero'}
        </h1>

        {error && (
          <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}
        {success && (
          <div className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">
            {success}
          </div>
        )}

        <div className="mt-5 grid gap-4">
          <Field label="Nombre">
            <input
              value={form.nombre}
              onChange={(event) => updateField('nombre', event.target.value)}
              className={inputClass}
              placeholder="Nombre de la mascota"
            />
          </Field>
          <Field label="Raza">
            <input
              value={form.raza}
              onChange={(event) => updateField('raza', event.target.value)}
              className={inputClass}
              placeholder="Ej. Mestizo, Labrador"
            />
          </Field>
          <Field label="Foto">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) =>
                setPhotoFile(event.target.files?.[0] ?? null)
              }
              className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-[#174b91] file:px-3 file:py-2 file:font-bold file:text-white"
            />
          </Field>
          <Field label="Nivel de energía">
            <select
              value={form.nivel_energia}
              onChange={(event) =>
                updateField('nivel_energia', event.target.value)
              }
              className={inputClass}
            >
              <option value="baja">Baja</option>
              <option value="media">Media</option>
              <option value="alta">Alta</option>
            </select>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Con personas">
              <select
                value={form.sociabilidad_personas}
                onChange={(event) =>
                  updateField('sociabilidad_personas', event.target.value)
                }
                className={inputClass}
              >
                <option value="sociable">Sociable</option>
                <option value="reservado">Reservado</option>
                <option value="reactivo">Reactivo</option>
              </select>
            </Field>
            <Field label="Con perros">
              <select
                value={form.sociabilidad_perros}
                onChange={(event) =>
                  updateField('sociabilidad_perros', event.target.value)
                }
                className={inputClass}
              >
                <option value="sociable">Sociable</option>
                <option value="reservado">Reservado</option>
                <option value="reactivo">Reactivo</option>
              </select>
            </Field>
          </div>
          <Field label="Número de microchip">
            <input
              value={form.numero_microchip}
              onChange={(event) =>
                updateField('numero_microchip', event.target.value)
              }
              className={inputClass}
              placeholder="Opcional"
            />
          </Field>
          <Field label="Cuidados e instrucciones especiales">
            <textarea
              value={form.instrucciones_especiales}
              onChange={(event) =>
                updateField('instrucciones_especiales', event.target.value)
              }
              rows={4}
              className={`${inputClass} h-auto py-3`}
              placeholder="Medicamentos, temores, alergias o indicaciones."
            />
          </Field>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-5 h-12 w-full rounded-xl bg-[#174b91] font-extrabold text-white disabled:opacity-55"
        >
          {loading
            ? 'Guardando...'
            : editingId
              ? 'Guardar cambios'
              : 'Registrar mascota'}
        </button>
        {editingId && (
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setForm(emptyForm);
            }}
            className="mt-3 w-full text-sm font-bold text-slate-500"
          >
            Cancelar edición
          </button>
        )}
      </form>

      <section>
        <h2 className="text-2xl font-black text-[#102548]">Mis mascotas</h2>
        <p className="mt-1 text-sm text-slate-500">
          Solo tú puedes administrar estos perfiles.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {pets.map((pet) => (
            <article
              key={pet.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <div
                className="h-44 bg-slate-200 bg-cover bg-center"
                style={
                  pet.foto_url
                    ? { backgroundImage: `url("${pet.foto_url}")` }
                    : undefined
                }
              />
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-black">{pet.nombre}</h3>
                    <p className="text-sm text-slate-500">
                      {pet.raza || 'Raza no indicada'}
                    </p>
                  </div>
                  <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-[#174b91]">
                    Energía {pet.nivel_energia || 'media'}
                  </span>
                </div>
                {pet.instrucciones_especiales && (
                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    {pet.instrucciones_especiales}
                  </p>
                )}
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => editPet(pet)}
                    className="flex-1 rounded-lg bg-blue-50 px-3 py-2 text-sm font-bold text-[#174b91]"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => deletePet(pet)}
                    className="rounded-lg bg-red-50 px-3 py-2 text-sm font-bold text-red-700"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            </article>
          ))}
          {pets.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 sm:col-span-2">
              Todavía no has registrado mascotas.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function Field({
  children,
  label,
}: {
  children: React.ReactNode;
  label: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-slate-700">
        {label}
      </span>
      {children}
    </label>
  );
}
