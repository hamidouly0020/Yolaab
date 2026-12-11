<template>
  <div class="mx-auto max-w-3xl px-4 py-8">
    <h1 class="mb-6 text-center text-3xl font-bold text-blue-700 md:text-4xl">Réserver un service</h1>

    <div class="mb-8 flex items-center" aria-label="Progression">
      <div v-for="(label, index) in stepLabels" :key="label" class="flex flex-1 items-center">
        <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold"
          :class="index + 1 <= step ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-500'">
          {{ index + 1 }}
        </div>
        <div v-if="index < stepLabels.length - 1" class="h-1 flex-1" :class="index + 1 < step ? 'bg-blue-600' : 'bg-slate-200'" />
      </div>
    </div>

    <form @submit.prevent="submit" class="rounded-3xl border border-blue-100 bg-white p-5 shadow-xl md:p-8">
      <section v-if="step === 1">
        <h2 class="mb-5 text-xl font-bold text-blue-700">1. Choisissez un service</h2>
        <div class="grid gap-3 sm:grid-cols-2">
          <button v-for="service in services" :key="service.id" type="button" @click="selectService(service.id)"
            class="rounded-2xl border-2 p-4 text-left font-semibold transition"
            :class="form.typeService.includes(service.id) ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-700 hover:border-blue-300'">
            {{ service.label }}
          </button>
        </div>
      </section>

      <section v-if="step === 2 && selectedServices.length">
        <h2 class="mb-5 text-xl font-bold text-blue-700">2. Détails des services</h2>
        <div v-for="service in selectedServices" :key="service.id" class="mb-6 rounded-2xl bg-blue-50 p-5">
          <h3 class="mb-4 font-bold text-blue-700">{{ service.label }}</h3>
          <div class="grid gap-4 sm:grid-cols-2">
            <div v-for="field in service.fields" :key="field.key" :class="field.type === 'textarea' ? 'sm:col-span-2' : ''">
              <div class="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1">
                <label class="text-sm font-semibold text-slate-700">{{ field.label }}{{ field.required ? ' *' : '' }}</label>
                <span v-if="getFieldHint(service.id, field)" class="text-xs text-slate-500">{{ getFieldHint(service.id, field) }}</span>
              </div>
              <input v-if="field.type === 'number' || field.type === 'text'" v-model="form.serviceDetails[service.id][field.key]"
                :type="field.type" :min="field.min" :max="field.max" class="w-full rounded-xl border-2 border-slate-200 px-4 py-3 outline-none focus:border-blue-600" />
              <textarea v-else-if="field.type === 'textarea'" v-model="form.serviceDetails[service.id][field.key]" rows="4"
                class="w-full rounded-xl border-2 border-slate-200 px-4 py-3 outline-none focus:border-blue-600" />
              <select v-else v-model="form.serviceDetails[service.id][field.key]" class="w-full rounded-xl border-2 border-slate-200 px-4 py-3 outline-none focus:border-blue-600">
                <option value="">Sélectionnez une option</option>
                <option v-for="option in field.options" :key="option.value" :value="option.value">{{ option.label }}</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <section v-if="step === 3">
        <h2 class="mb-5 text-xl font-bold text-blue-700">3. Lieu d’intervention</h2>
        <div class="grid gap-3 sm:grid-cols-2">
          <button type="button" @click="form.lieuIntervention = 'sur-place'" class="rounded-2xl border-2 p-5 font-semibold"
            :class="form.lieuIntervention === 'sur-place' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-200'">
            Sur place (chez le client)
          </button>
          <button type="button" @click="selectLocalLocation('nos-locaux')" class="rounded-2xl border-2 p-5 font-semibold"
            :class="form.lieuIntervention === 'nos-locaux' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-200'">
            Dans nos locaux
          </button>
        </div>
      </section>

      <section v-if="step === 4">
        <h2 class="mb-5 text-xl font-bold text-blue-700">4. Délai souhaité</h2>
        <label class="mb-2 block text-sm font-semibold text-slate-700">Date ou délai souhaité *</label>
        <input v-model="form.delaiSouhaite" type="text" placeholder="Ex: 27 novembre 2026 / cette semaine"
          class="w-full rounded-xl border-2 border-slate-200 px-4 py-3 outline-none focus:border-blue-600" />
      </section>

      <section v-if="step === 5">
        <h2 class="mb-5 text-xl font-bold text-blue-700">5. Vos informations</h2>
        <div class="grid gap-4 sm:grid-cols-2">
          <div><label class="mb-2 block text-sm font-semibold">Nom *</label><input v-model="form.nom" type="text" class="input" /></div>
          <div><label class="mb-2 block text-sm font-semibold">Prénom *</label><input v-model="form.prenom" type="text" class="input" /></div>
          <div><label class="mb-2 block text-sm font-semibold">Téléphone *</label><input v-model="form.telephone" type="tel" placeholder="77 123 45 67" class="input" /></div>
          <div v-if="form.lieuIntervention === 'sur-place'"><label class="mb-2 block text-sm font-semibold">Localisation *</label><input v-model="form.localisation" type="text" placeholder="Quartier, ville…" class="input" /></div>
          <div v-else><label class="mb-2 block text-sm font-semibold">Localisation <span class="text-slate-400">(facultative)</span></label><input v-model="form.localisation" type="text" placeholder="Ajouter une adresse ou un quartier" class="input" /></div>
        </div>
      </section>

      <section v-if="step === 6">
        <h2 class="mb-5 text-xl font-bold text-blue-700">6. Récapitulatif</h2>
        <dl class="space-y-3 rounded-2xl bg-slate-50 p-5">
          <div><dt class="text-sm text-slate-500">Détails</dt><dd class="font-semibold">{{ detailsSummary }}</dd></div>
          <div><dt class="text-sm text-slate-500">Lieu</dt><dd class="font-semibold">{{ form.lieuIntervention === 'sur-place' ? 'Sur place (chez le client)' : 'Dans nos locaux' }}</dd></div>
          <div><dt class="text-sm text-slate-500">Délai</dt><dd class="font-semibold">{{ form.delaiSouhaite }}</dd></div>
          <div><dt class="text-sm text-slate-500">Client</dt><dd class="font-semibold">{{ form.prenom }} {{ form.nom }} — {{ form.telephone }}</dd></div>
          <div v-if="form.lieuIntervention === 'sur-place'"><dt class="text-sm text-slate-500">Localisation</dt><dd class="font-semibold">{{ form.localisation }}</dd></div>
          <div><dt class="text-sm text-slate-500">Services</dt><dd class="font-semibold">{{ selectedServices.map((service: any) => service.label).join(', ') }}</dd></div>
        </dl>
      </section>

      <p v-if="errorMessage" class="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{{ errorMessage }}</p>

      <div class="mt-6 flex items-center justify-between gap-3">
        <button type="button" :disabled="step === 1" @click="previous" class="rounded-xl border-2 border-slate-200 px-5 py-3 font-bold disabled:cursor-not-allowed disabled:opacity-40">Précédent</button>
        <button v-if="step < 6" type="button" :disabled="!stepValid" @click="next" class="rounded-xl bg-blue-600 px-6 py-3 font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">Suivant</button>
        <button v-else type="submit" :disabled="submitting" class="rounded-xl bg-green-600 px-6 py-3 font-bold text-white disabled:opacity-40">{{ submitting ? 'Envoi…' : 'Envoyer' }}</button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useApi } from '~/composables/useApi'

const router = useRouter()
const { apiUrl } = useApi()
const step = ref(1)
const submitting = ref(false)
const errorMessage = ref('')
const fieldErrors = reactive<Record<string, string>>({})
const stepLabels = ['Service', 'Détails', 'Lieu', 'Délai', 'Client', 'Récapitulatif']
const services = ref<any[]>([])

const form = reactive<any>({
  nom: '', prenom: '', telephone: '', localisation: '', typeService: [] as string[], lieuIntervention: '', delaiSouhaite: '', serviceDetails: {} as Record<string, Record<string, any>>,
})

const selectedServices = computed(() => services.value.filter((service) => form.typeService.includes(service.id)))
const detailsSummary = computed(() => selectedServices.value.flatMap((service: any) => {
  return service.fields.map((field: any) => {
    const value = form.serviceDetails[service.id]?.[field.key]
    const option = field.options?.find((item: any) => item.value === value)
    return `${service.label} — ${field.label}: ${option?.label || value}`
  })
}).join(' · '))

const stepValid = computed(() => {
  if (step.value === 1) return form.typeService.length > 0
  if (step.value === 2) return selectedServices.value.every((service: any) =>
    service.fields.every((field: any) => isFieldValid(service.id, field)))
  if (step.value === 3) return Boolean(form.lieuIntervention)
  if (step.value === 4) return form.delaiSouhaite.trim().length >= 3
  if (step.value === 5) {
    const phoneValid = /^7[0678]\d{7}$/.test(form.telephone.replace(/\s+/g, ''))
    const localisationValid = form.lieuIntervention !== 'sur-place' || form.localisation.trim().length >= 3
    return form.nom.trim().length >= 2 && form.prenom.trim().length >= 2 && phoneValid && localisationValid
  }
  return true
})

onMounted(async () => {
  try {
    const response = await fetch(`${apiUrl}/reservations/services`)
    if (!response.ok) throw new Error('Impossible de charger les services')
    services.value = await response.json()
  } catch (error: any) {
    errorMessage.value = error.message || 'Impossible de charger les services'
  }
})

const isFieldValid = (serviceId: string, field: any) => {
  const value = form.serviceDetails[serviceId]?.[field.key]
  if (!field.required) return true
  if (field.type === 'number') return Number(value) >= (field.min ?? 1) && (!field.max || Number(value) <= field.max)
  return typeof value === 'string' && value.trim().length > 0
}

const clearError = (key: string) => { fieldErrors[key] = '' }

const selectService = (id: string) => {
  if (form.typeService.includes(id)) {
    form.typeService = form.typeService.filter((serviceId: string) => serviceId !== id)
    delete form.serviceDetails[id]
  } else {
    form.typeService.push(id)
    form.serviceDetails[id] = {}
  }
}

const selectLocalLocation = (lieu: 'sur-place' | 'nos-locaux') => {
  form.lieuIntervention = lieu
  if (lieu === 'nos-locaux') form.localisation = ''
}

const previous = () => { if (step.value > 1) step.value -= 1 }
const next = () => {
  if (!stepValid.value) return
  errorMessage.value = ''
  step.value += 1
}

const submit = async () => {
  if (!stepValid.value) return
  submitting.value = true
  errorMessage.value = ''
  try {
    const payload = {
      nom: form.nom.trim(), prenom: form.prenom.trim(), telephone: form.telephone.replace(/\s+/g, ''),
      ...(form.lieuIntervention === 'sur-place' ? { localisation: form.localisation.trim() } : {}),
      typeService: form.typeService, lieuIntervention: form.lieuIntervention,
      delaiSouhaite: form.delaiSouhaite.trim(), serviceDetails: form.serviceDetails,
    }
    const response = await fetch(`${apiUrl}/reservations`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    const result = await response.json()
    if (!response.ok) throw new Error(result.message || 'Erreur lors de l’envoi de la demande')

    const lines = ['DEMANDE DE RÉSERVATION YOLAAB', `Services: ${selectedServices.value.map((service: any) => service.label).join(', ')}`, `Lieu: ${payload.lieuIntervention === 'sur-place' ? 'Sur place' : 'Dans nos locaux'}`, `Délai: ${payload.delaiSouhaite}`, `Nom: ${payload.nom}`, `Prénom: ${payload.prenom}`, `Téléphone: ${payload.telephone}`]
    if (payload.localisation) lines.push(`Localisation: ${payload.localisation}`)
    selectedServices.value.forEach((service: any) => {
      lines.push(`\n${service.label}`)
      service.fields.forEach((field: any) => {
        const value = form.serviceDetails[service.id]?.[field.key]
        const option = field.options?.find((item: any) => item.value === value)
        lines.push(`${field.label}: ${option?.label || value}`)
      })
    })
    const url = `https://api.whatsapp.com/send?phone=221767957899&text=${encodeURIComponent(lines.join('\n'))}`
    window.open(url, '_blank')
    router.push('/home')
  } catch (error: any) {
    errorMessage.value = error.message || 'Erreur lors de l’envoi. Veuillez réessayer.'
  } finally {
    submitting.value = false
  }
}

const getFieldHint = (serviceId: string, field: any) => {
  if (field.key !== 'descriptionService') return ''

  if (serviceId === 'canapes') return 'Écrire nombre places'
  if (serviceId === 'tapis') return 'Préciser la dimension de chaque tapis'
  if (serviceId === 'nettoyage-automobile') return "Précision sur l'état du véhicule"
  return ''
}
</script>

<style scoped>
.input { width: 100%; border: 2px solid #e2e8f0; border-radius: 0.75rem; padding: 0.75rem 1rem; outline: none; }
.input:focus { border-color: #2563eb; }
</style>
