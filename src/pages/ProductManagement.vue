<script setup lang="ts">
import { createColumnHelper } from '@tanstack/vue-table'
import { ref, reactive, computed, h } from 'vue'
import DataTable from '../components/DataTable.vue'
import Button from '../components/ui/Button.vue'
import Input from '../components/ui/Input.vue'
import Label from '../components/ui/Label.vue'
import ConfirmActionDialog from '../components/ConfirmActionDialog.vue'

// Types
interface Product {
    id: number;
    name: string;
    category: string;
    price: number;
    stockQuantity: number;
    status: "in_stock" | "out_of_stock" | "discontinued";
    createdAt?: string;
}

// Data
const products = ref<Product[]>([
{
    id: 1,
    name: 'Potato',
    category: 'vegetable',
    price: 3500,
    stockQuantity: 120,
    status: 'in_stock',
    createdAt: '2024-01-16',
},
{
    id: 2,
    name: 'Apple',
    category: 'fruit',
    price: 8000,
    stockQuantity: 0,
    status: 'out_of_stock',
    createdAt: '2024-02-05',
},
{
    id: 3,
    name: 'Beef',
    category: 'meat',
    price: 55000,
    stockQuantity: 3,
    status: 'in_stock',
    createdAt: '2024-02-18',
},
{
    id: 4,
    name: 'Milk 1L',
    category: 'dairy',
    price: 9000,
    stockQuantity: 25,
    status: 'in_stock',
    createdAt: '2024-03-01',
},
{
    id: 5,
    name: 'Rice (5kg)',
    category: 'grain',
    price: 75000,
    stockQuantity: 0,
    status: 'discontinued',
    createdAt: '2024-03-12',
},
{
    id: 6,
    name: 'Carrot',
    category: 'vegetable',
    price: 4200,
    stockQuantity: 8,
    status: 'in_stock',
    createdAt: '2024-03-15',
},
])

const loading = ref(false)
const showProductForm = ref(false)
const showDeleteDialog = ref(false)
const editingProduct = ref<Product | null>(null)
const productToDelete = ref<Product | null>(null)

// Form data
const productForm = reactive({
    name: '',
    category: '',
    price: 0,
    stockQuantity: 0,
    status: 'in_stock' as Product['status'],
    createdAt: ''
})

// Table setup
const columnHelper = createColumnHelper<Product>()

const columns = [
columnHelper.accessor('name', {
    header: 'Product Name',
    cell: ({ getValue }) => getValue(),
}),
columnHelper.accessor('category', {
    header: 'Category',
    cell: ({ getValue }) => getValue(),
}),
columnHelper.accessor('price', {
    header: 'Price',
    cell: ({ row }) => formatCurrency(row.original.price)
}),
columnHelper.accessor('stockQuantity', {
    header: 'Stock Quantity',
    cell: ({ row }) => {
        const qty = row.original.stockQuantity
        
        return h(
        'span',
        {
            class: `inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
            qty < 10 ? 'text-red-600 bg-red-50' : 'text-gray-900 bg-gray-50'
            }`
        },
        String(qty)
        )
    }
}),
columnHelper.accessor('status', {
    header: 'Status',
    cell: ({ getValue }) => {
        const status = getValue()
        const statusColors = {
            in_stock: 'bg-green-100 text-green-800',
            out_of_stock: 'bg-red-100 text-red-800',
            discontinued: 'bg-gray-100 text-gray-800',
        }
        const statusTranslate = {
            in_stock: "In Stock",
            out_of_stock: "Out of Stock",
            discontinued: "Discontinued",
        }
        return h('span', {
            class: `inline-flex px-2 py-1 text-xs font-semibold rounded-full ${statusColors[status]}`
        }, statusTranslate[status])
    },
}),
columnHelper.display({
    id: 'actions',
    header: 'Actions',
    cell: ({ row: { original } }) => {
        return h('div', { class: 'flex gap-2' }, [
        h(Button, {
            variant: 'outline',
            size: 'sm',
            onClick: () => editProduct(original)
        }, () => 'Edit'),
        h(Button, {
            variant: 'destructive',
            size: 'sm',
            onClick: () => confirmDelete(original)
        }, () => 'Delete'),
        ])
    },
}),
]

// Computed
const isEditing = computed(() => editingProduct.value !== null)

// Methods
const resetForm = () => {
    productForm.name = ''
    productForm.category = ''
    productForm.price = 0
    productForm.stockQuantity = 0
    productForm.createdAt = ''
    productForm.status = 'in_stock'
}

const openProductForm = (): void => {
    resetForm()
    editingProduct.value = null
    showProductForm.value = true
}

const editProduct = (product: Product) => {
    editingProduct.value = product
    productForm.name = product.name
    productForm.category = product.category
    productForm.price = product.price
    productForm.createdAt = product.createdAt
    productForm.stockQuantity = product.stockQuantity
    productForm.status = product.status
    showProductForm.value = true
}

const saveProduct = () => {
    if (!productForm.name || !productForm.category) return
    
    loading.value = true
    
    // Simulate API call
    setTimeout(() => {
        if (isEditing.value && editingProduct.value) {
            // Update existing product
            const index = products.value.findIndex(u => u.id === editingProduct.value!.id)
            if (index !== -1) {
                products.value[index] = {
                    ...editingProduct.value,
                    name: productForm.name,
                    category: productForm.category,
                    stockQuantity: productForm.stockQuantity,
                    price: productForm.price,
                    status: productForm.status,
                }
            }
        } else {
            // Add new product
            const newProduct: Product = {
                id: Math.max(...products.value.map(u => u.id)) + 1,
                name: productForm.name,
                category: productForm.category,
                stockQuantity: productForm.stockQuantity,
                price: productForm.price,
                status: productForm.status,
                createdAt: "22024412214"
            }
            console.log(newProduct);
            
            products.value.push(newProduct)
        }
        
        loading.value = false
        showProductForm.value = false
        editingProduct.value = null
    }, 1000)
}

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 0,
    }).format(value)
}

const confirmDelete = (product: Product) => {
    productToDelete.value = product
    showDeleteDialog.value = true
}

const deleteProduct = () => {
    if (productToDelete.value) {
        products.value = products.value.filter(u => u.id !== productToDelete.value!.id)
        productToDelete.value = null
        showDeleteDialog.value = false
    }
}

const productList = computed(() => products.value)


const cancelDelete = () => {
    productToDelete.value = null
    showDeleteDialog.value = false
}

const cancelForm = () => {
    showProductForm.value = false
    editingProduct.value = null
    resetForm()
}
</script>

<template>
    <div class="space-y-6">
        <!-- Header -->
        <div class="flex items-center justify-between">
            <div>
                <h1 class="text-3xl font-bold text-gray-900">Product Management</h1>
            </div>
            <Button @click="openProductForm" class="bg-blue-600 hover:bg-blue-700">
                Add New Product
            </Button>
        </div>
        
        <!-- Product Table -->
        <div class="bg-white rounded-lg shadow">
            <DataTable :data="productList" :columns="columns" :loading="false" />
        </div>
        
        <!-- Product Form Modal -->
        <div v-if="showProductForm" class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div class="bg-white rounded-lg p-6 w-full max-w-md mx-4">
                <h2 class="text-xl font-semibold mb-4">
                    {{ isEditing ? 'Edit Product' : 'Add New Product' }}
                </h2>
                
                <form @submit.prevent="saveProduct" class="space-y-4">
                    <div>
                        <Label for="name">Name</Label>
                        <Input id="name" v-model="productForm.name" placeholder="Enter product name" required class="mt-1" />
                    </div>
                    
                    <div>
                        <Label for="category">Category</Label>
                        <Input id="category" v-model="productForm.category" placeholder="Enter product category" required class="mt-1" />
                    </div>
                    
                    <div>
                        <Label for="price">Price</Label>
                        <Input id="price" v-model.number="productForm.price" type="number" placeholder="Enter product price" required class="mt-1" />
                    </div>
                    
                    <div>
                        <Label for="stockQuantity">Stock Quantity</Label>
                        <Input id="stockQuantity" v-model.number="productForm.stockQuantity" type="number" placeholder="Enter stock quantity" required class="mt-1" />
                    </div>
                    
                    <div>
                        <Label for="status">Status</Label>
                        <select id="status" v-model="productForm.status"
                        class="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                        <option value="in_stock">In Stock</option>
                        <option value="out_of_stock">Out of stock</option>
                        <option value="discontinued">Discontinued</option>
                    </select>
                </div>
                
                <div class="flex gap-3 pt-4">
                    <Button type="submit" :disabled="loading" class="flex-1 bg-blue-600 hover:bg-blue-700">
                        {{ loading ? 'Saving...' : (isEditing ? 'Update product' : 'Create product') }}
                    </Button>
                    <Button type="button" variant="outline" @click="cancelForm" class="flex-1">
                        Cancel
                    </Button>
                </div>
            </form>
        </div>
    </div>
    
    <!-- Delete Confirmation Dialog -->
    <ConfirmActionDialog v-model:open="showDeleteDialog" title="Delete Product"
    :description="`Are you sure you want to delete ${productToDelete?.name}? This action cannot be undone.`"
    action-variant="destructive" @continue-action="deleteProduct" @cancel-action="cancelDelete" />
</div>
</template>
