<script setup lang="ts">
import { onMounted, reactive, ref, computed } from 'vue'
import type { ApexOptions } from 'apexcharts'

interface AnalyticsData {
    totalUsers: number
    totalProducts: number
    totalRevenue: number
    activeSessions: number
    revenueByMonth: Array<{ month: string; revenue: number }>
}

type MetricKey = keyof Pick<
AnalyticsData,
'totalUsers' | 'totalProducts' | 'totalRevenue' | 'activeSessions'
>

const loading = ref(true)
const hasError = ref(false)
const timer = ref<number | null>(null)

const data = reactive<AnalyticsData>({
    totalUsers: 0,
    totalProducts: 0,
    totalRevenue: 0,
    activeSessions: 0,
    revenueByMonth: [],
})

const previous = reactive<Record<MetricKey, number>>({
    totalUsers: 0,
    totalProducts: 0,
    totalRevenue: 0,
    activeSessions: 0,
})

function mockFetch(): Promise<AnalyticsData> {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                totalUsers: 12450,
                totalProducts: 842,
                totalRevenue: 385000,
                activeSessions: 312,
                revenueByMonth: [
                { month: 'Jan', revenue: 22000 },
                { month: 'Feb', revenue: 26000 },
                { month: 'Mar', revenue: 24000 },
                { month: 'Apr', revenue: 30000 },
                { month: 'May', revenue: 34000 },
                { month: 'Jun', revenue: 38000 },
                { month: 'Jul', revenue: 42000 },
                { month: 'Aug', revenue: 46000 },
                { month: 'Sep', revenue: 41000 },
                { month: 'Oct', revenue: 39000 },
                { month: 'Nov', revenue: 45000 },
                { month: 'Dec', revenue: 52000 },
                ],
            })
        }, 900)
    })
}

function applyData(next: AnalyticsData) {
    previous.totalUsers = data.totalUsers
    previous.totalProducts = data.totalProducts
    previous.totalRevenue = data.totalRevenue
    previous.activeSessions = data.activeSessions
    
    data.totalUsers = next.totalUsers
    data.totalProducts = next.totalProducts
    data.totalRevenue = next.totalRevenue
    data.activeSessions = next.activeSessions
    data.revenueByMonth = next.revenueByMonth
}

function startRealtime() {
  stopRealtime()

  timer.value = setInterval(() => {
    const next: AnalyticsData = {
      totalUsers: (data.totalUsers || 10000) + Math.floor(Math.random() * 20 - 10),
      totalProducts: (data.totalProducts || 500) + Math.floor(Math.random() * 5 - 2),
      totalRevenue: (data.totalRevenue || 300000) + Math.floor(Math.random() * 1000 - 500),
      activeSessions: (data.activeSessions || 250) + Math.floor(Math.random() * 20 - 10),
      revenueByMonth: data.revenueByMonth.map(m => ({
        ...m,
        revenue: m.revenue + Math.floor(Math.random() * 2000 - 1000),
      })),
    }

    applyData(next)

    chartSeries.value = [{
      name: "Revenue",
      data: next.revenueByMonth.map(m => m.revenue),
    }]

    chartOptions.value = {
      ...chartOptions.value,
      xaxis: {
        categories: next.revenueByMonth.map(m => m.month),
      }
    }
  }, 5000)
}


function stopRealtime() {
    if (timer.value) {
        clearInterval(timer.value)
        timer.value = null
    }
}

onMounted(async () => {
    try {
        loading.value = true
        hasError.value = false
        const initial = await mockFetch()
        applyData(initial)
        chartCategories.value = initial.revenueByMonth.map(m => m.month)
        chartSeries.value = [{ name: 'Revenue', data: initial.revenueByMonth.map(m => m.revenue) }]
    } catch {
        hasError.value = true
    } finally {
        loading.value = false
        if (!hasError.value) startRealtime()
    }
})


const formatCurrency = (v: number) =>
new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(v)

const formatNumber = (v: number) =>
new Intl.NumberFormat('en-US').format(v)

function pctChange(key: MetricKey): { pct: number; positive: boolean } {
    const prev = previous[key] || 0
    const curr = data[key] || 0
    if (prev === 0) return { pct: 0, positive: true }
    const delta = ((curr - prev) / prev) * 100
    return { pct: Math.abs(delta), positive: delta >= 0 }
}

const cards = computed(() => [
{
    key: 'totalUsers' as const,
    title: 'Total Users',
    value: formatNumber(data.totalUsers),
    icon: '👥',
    ...pctChange('totalUsers'),
},
{
    key: 'totalProducts' as const,
    title: 'Total Products',
    value: formatNumber(data.totalProducts),
    icon: '📦',
    ...pctChange('totalProducts'),
},
{
    key: 'totalRevenue' as const,
    title: 'Total Revenue',
    value: formatCurrency(data.totalRevenue),
    icon: '💰',
    ...pctChange('totalRevenue'),
},
{
    key: 'activeSessions' as const,
    title: 'Active Sessions',
    value: formatNumber(data.activeSessions),
    icon: '⚡',
    ...pctChange('activeSessions'),
},
])

const chartCategories = ref<string[]>([])
const chartSeries = ref([{ name: 'Revenue', data: [] as number[] }])

const chartOptions = ref<ApexOptions>({
    chart: {
        type: 'bar',
        animations: { enabled: true, speed: 500 },
        toolbar: { show: false },
        height: 320,
    },
    plotOptions: {
        bar: {
            borderRadius: 6,
            columnWidth: '45%',
        },
    },
    dataLabels: { enabled: false },
    xaxis: {
        categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
        labels: { rotate: -45 },
        tooltip: { enabled: false },
    },
    yaxis: {
        labels: { formatter: (v: number) => `$${Math.round(v / 1000)}k` },
    },
    tooltip: {
        y: { formatter: (v: number) => formatCurrency(v) },
    },
    grid: { strokeDashArray: 4 },
    responsive: [
    {
        breakpoint: 640,
        options: {
            chart: { height: 280 },
            plotOptions: { bar: { columnWidth: '55%' } },
            xaxis: { labels: { rotate: 0 } },
        },
    },
    ],
})
</script>

<template>
    
    <!-- Header -->
    <div class="flex items-center justify-between mb-4">
        <div>
            <h1 class="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
        </div>
    </div>

    <div class="space-y-6">
        <!-- Loading state -->
        <div v-if="loading" class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div v-for="n in 4" :key="n" class="rounded-xl border bg-white p-4 shadow-sm">
                <div class="h-4 w-24 animate-pulse rounded bg-gray-200 mb-3"></div>
                <div class="h-8 w-32 animate-pulse rounded bg-gray-200"></div>
                <div class="mt-4 h-3 w-20 animate-pulse rounded bg-gray-200"></div>
            </div>
            <div class="col-span-1 sm:col-span-2 lg:col-span-4 rounded-xl border bg-white p-4 shadow-sm">
                <div class="h-64 animate-pulse rounded bg-gray-100"></div>
            </div>
        </div>
        
        <!-- Error / Empty state -->
        <div v-else-if="hasError || data.revenueByMonth.length === 0" class="flex flex-col items-center justify-center rounded-xl border bg-white p-10 text-center">
            <div class="text-3xl">📭</div>
            <p class="mt-3 text-lg font-semibold">No analytics available</p>
            <p class="text-gray-500">Try again later or check your data source.</p>
        </div>
        
        <!-- Content -->
        <div v-else class="space-y-6">
            <!-- Cards -->
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div
                v-for="c in cards"
                :key="c.key"
                class="group rounded-xl border bg-white p-4 shadow-sm transition hover:shadow-md"
                >
                <div class="flex items-center justify-between">
                    <div class="text-2xl">{{ c.icon }}</div>
                    <div
                    :class="[
                    'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
                    c.positive ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                    ]"
                    >
                    <span>{{ c.positive ? '↑' : '↓' }}</span>
                    <span class="ml-1">{{ c.pct.toFixed(1) }}%</span>
                </div>
            </div>
            <p class="mt-2 text-sm text-gray-500">{{ c.title }}</p>
            <p class="text-2xl font-semibold tracking-tight">{{ c.value }}</p>
        </div>
    </div>
    
    <!-- Chart -->
    <div class="rounded-xl border bg-white p-4 shadow-sm">
        <div class="mb-2 flex items-center justify-between">
            <h3 class="text-base font-semibold">Revenue by Month</h3>
        </div>
        <apexchart
        type="bar"
        height="320"
        :options="chartOptions"
        :series="chartSeries"
        />
    </div>
</div>
</div>
</template>

<style scoped>
/* optional: smoother hover shadows on cards */
</style>
