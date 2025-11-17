<template>
  <div class="container mx-auto py-8 px-4">
    <div class="flex justify-between items-center mb-6">
      <div>
        <h1 class="text-3xl font-bold">Gestión de Productos</h1>
        <p class="text-muted-foreground mt-1">
          Administra tu catálogo de productos
        </p>
      </div>
      <Button @click="handleCreate" class="gap-2">
        <Plus class="size-4" />
        Nuevo Producto
      </Button>
    </div>

    <div v-if="loading" class="flex justify-center items-center py-12">
      <Loader2 class="size-8 animate-spin text-muted-foreground" />
    </div>
    <div v-else-if="products.length === 0" class="text-center py-12">
      <p class="text-muted-foreground text-lg">
        No hay productos. Crea tu primer producto para comenzar.
      </p>
    </div>
    <div v-else class="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Nombre</TableHead>
            <TableHead>Descripción</TableHead>
            <TableHead>Categoría</TableHead>
            <TableHead>Precio</TableHead>
            <TableHead>Stock</TableHead>
            <TableHead class="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="product in products" :key="product.id">
            <TableCell class="font-medium">{{ product.id }}</TableCell>
            <TableCell>{{ product.name }}</TableCell>
            <TableCell class="max-w-md truncate">
              {{ product.description }}
            </TableCell>
            <TableCell>{{ product.category }}</TableCell>
            <TableCell>{{ formatPrice(product.price) }}</TableCell>
            <TableCell>
              <span
                :class="product.stock < 10 ? 'text-destructive font-medium' : ''"
              >
                {{ product.stock }}
              </span>
            </TableCell>
            <TableCell class="text-right">
              <div class="flex justify-end gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  @click="handleEdit(product)"
                >
                  <Edit class="size-4" />
                </Button>
                <Button
                  variant="destructive"
                  size="icon"
                  @click="handleDeleteClick(product)"
                >
                  <Trash2 class="size-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>

    <!-- Diálogo para crear/editar producto -->
    <Dialog :model-value="isDialogOpen" @update:model-value="handleDialogChange">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {{ selectedProduct ? 'Editar Producto' : 'Nuevo Producto' }}
          </DialogTitle>
          <DialogDescription>
            {{
              selectedProduct
                ? 'Modifica la información del producto'
                : 'Completa los datos para crear un nuevo producto'
            }}
          </DialogDescription>
        </DialogHeader>
        <form @submit.prevent="handleSave">
          <div class="grid gap-4 py-4">
            <div class="grid gap-2">
              <Label :for="'name'">
                Nombre <span class="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                v-model="formData.name"
                placeholder="Ej: Laptop Dell XPS 13"
              />
            </div>
            <div class="grid gap-2">
              <Label :for="'description'">Descripción</Label>
              <Textarea
                id="description"
                v-model="formData.description"
                placeholder="Descripción del producto"
                :rows="3"
              />
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div class="grid gap-2">
                <Label :for="'price'">
                  Precio <span class="text-destructive">*</span>
                </Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  v-model="formData.price"
                  placeholder="0.00"
                />
              </div>
              <div class="grid gap-2">
                <Label :for="'stock'">
                  Stock <span class="text-destructive">*</span>
                </Label>
                <Input
                  id="stock"
                  type="number"
                  v-model="formData.stock"
                  placeholder="0"
                />
              </div>
            </div>
            <div class="grid gap-2">
              <Label :for="'category'">
                Categoría <span class="text-destructive">*</span>
              </Label>
              <Select
                :model-value="formData.category"
                @update:model-value="(value) => (formData.category = value)"
                :items="categoryItems"
                placeholder="Selecciona una categoría"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              @click="isDialogOpen = false"
              :disabled="isSubmitting"
            >
              Cancelar
            </Button>
            <Button type="submit" :disabled="isSubmitting">
              <Loader2
                v-if="isSubmitting"
                class="size-4 animate-spin mr-2"
              />
              {{ isSubmitting ? 'Guardando...' : 'Guardar' }}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>

    <!-- Diálogo de confirmación para eliminar -->
    <AlertDialog
      :model-value="isDeleteDialogOpen"
      @update:model-value="isDeleteDialogOpen = $event"
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
          <AlertDialogDescription>
            Esta acción no se puede deshacer. Se eliminará permanentemente el
            producto "{{ productToDelete?.name }}".
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel @click="isDeleteDialogOpen = false">
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction
            @click="handleDelete"
            class="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            Eliminar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Plus, Edit, Trash2, Loader2 } from 'lucide-vue-next'
import Button from '@/components/ui/Button.vue'
import Table from '@/components/ui/Table.vue'
import TableHeader from '@/components/ui/TableHeader.vue'
import TableBody from '@/components/ui/TableBody.vue'
import TableRow from '@/components/ui/TableRow.vue'
import TableHead from '@/components/ui/TableHead.vue'
import TableCell from '@/components/ui/TableCell.vue'
import Dialog from '@/components/ui/Dialog.vue'
import DialogContent from '@/components/ui/DialogContent.vue'
import DialogHeader from '@/components/ui/DialogHeader.vue'
import DialogTitle from '@/components/ui/DialogTitle.vue'
import DialogDescription from '@/components/ui/DialogDescription.vue'
import DialogFooter from '@/components/ui/DialogFooter.vue'
import AlertDialog from '@/components/ui/AlertDialog.vue'
import AlertDialogContent from '@/components/ui/AlertDialogContent.vue'
import AlertDialogHeader from '@/components/ui/AlertDialogHeader.vue'
import AlertDialogTitle from '@/components/ui/AlertDialogTitle.vue'
import AlertDialogDescription from '@/components/ui/AlertDialogDescription.vue'
import AlertDialogFooter from '@/components/ui/AlertDialogFooter.vue'
import AlertDialogCancel from '@/components/ui/AlertDialogCancel.vue'
import AlertDialogAction from '@/components/ui/AlertDialogAction.vue'
import Input from '@/components/ui/Input.vue'
import Textarea from '@/components/ui/Textarea.vue'
import Label from '@/components/ui/Label.vue'
import Select from '@/components/ui/Select.vue'

const API_URL = 'http://localhost:3001/api'

interface Product {
  id: number
  name: string
  description: string
  price: number
  category: string
  stock: number
  createdAt: string
}

const products = ref<Product[]>([])
const loading = ref(true)
const isDialogOpen = ref(false)
const isDeleteDialogOpen = ref(false)
const selectedProduct = ref<Product | null>(null)
const isSubmitting = ref(false)
const productToDelete = ref<Product | null>(null)

const formData = ref({
  name: '',
  description: '',
  price: '',
  category: '',
  stock: '',
})

const categoryItems = [
  { value: 'Electrónica', label: 'Electrónica' },
  { value: 'Muebles', label: 'Muebles' },
  { value: 'Ropa', label: 'Ropa' },
  { value: 'Hogar', label: 'Hogar' },
  { value: 'Deportes', label: 'Deportes' },
  { value: 'Otros', label: 'Otros' },
]

// Cargar productos
const fetchProducts = async () => {
  try {
    loading.value = true
    const response = await fetch(`${API_URL}/products`)
    const result = await response.json()
    if (result.success) {
      products.value = result.data
    }
  } catch (error) {
    console.error('Error al cargar productos:', error)
  } finally {
    loading.value = false
  }
}

// Abrir diálogo para crear nuevo producto
const handleCreate = () => {
  selectedProduct.value = null
  formData.value = {
    name: '',
    description: '',
    price: '',
    category: '',
    stock: '',
  }
  isDialogOpen.value = true
}

// Abrir diálogo para editar producto
const handleEdit = (product: Product) => {
  selectedProduct.value = product
  formData.value = {
    name: product.name,
    description: product.description,
    price: product.price.toString(),
    category: product.category,
    stock: product.stock.toString(),
  }
  isDialogOpen.value = true
}

// Guardar producto (crear o actualizar)
const handleSave = async () => {
  // Validar campos requeridos con mensajes específicos
  // Manejar casos donde los valores pueden ser null, undefined, o cadenas vacías
  const name = (formData.value.name?.trim() || '').trim()
  const priceValue = formData.value.price
  const priceStr = priceValue !== null && priceValue !== undefined && priceValue !== '' 
    ? String(priceValue).trim() 
    : ''
  const category = (formData.value.category?.trim() || '').trim()
  const stockValue = formData.value.stock
  const stockStr = stockValue !== null && stockValue !== undefined && stockValue !== '' 
    ? String(stockValue).trim() 
    : ''

  // Validar cada campo individualmente con mensajes específicos
  if (!name) {
    alert('Por favor ingresa el nombre del producto')
    return
  }

  if (!priceStr) {
    alert('Por favor ingresa el precio del producto')
    return
  }

  if (!category) {
    alert('Por favor selecciona una categoría')
    return
  }

  if (!stockStr) {
    alert('Por favor ingresa el stock del producto')
    return
  }

  // Validar que los valores numéricos sean válidos
  const priceNum = parseFloat(priceStr)
  const stockNum = parseInt(stockStr)

  if (isNaN(priceNum)) {
    alert('Por favor ingresa un precio válido (debe ser un número)')
    return
  }

  if (priceNum < 0) {
    alert('Por favor ingresa un precio válido (debe ser mayor o igual a 0)')
    return
  }

  if (isNaN(stockNum)) {
    alert('Por favor ingresa un stock válido (debe ser un número)')
    return
  }

  if (stockNum < 0) {
    alert('Por favor ingresa un stock válido (debe ser mayor o igual a 0)')
    return
  }

  isSubmitting.value = true
  try {
    const productPayload = {
      name: name,
      description: formData.value.description?.trim() || '',
      price: priceNum,
      category: category,
      stock: stockNum,
    }

    if (selectedProduct.value) {
      // Actualizar producto existente
      const response = await fetch(
        `${API_URL}/products/${selectedProduct.value.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(productPayload),
        }
      )
      const result = await response.json()
      if (result.success) {
        await fetchProducts()
        isDialogOpen.value = false
        // Limpiar el formulario después de actualizar
        selectedProduct.value = null
        formData.value = {
          name: '',
          description: '',
          price: '',
          category: '',
          stock: '',
        }
      } else {
        alert(result.message || 'Error al actualizar el producto')
      }
    } else {
      // Crear nuevo producto
      const response = await fetch(`${API_URL}/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(productPayload),
      })
      const result = await response.json()
      if (result.success) {
        await fetchProducts()
        isDialogOpen.value = false
        // Limpiar el formulario después de crear
        selectedProduct.value = null
        formData.value = {
          name: '',
          description: '',
          price: '',
          category: '',
          stock: '',
        }
      } else {
        alert(result.message || 'Error al crear el producto')
      }
    }
  } catch (error) {
    console.error('Error al guardar producto:', error)
    alert('Error al guardar el producto')
  } finally {
    isSubmitting.value = false
  }
}

// Confirmar eliminación
const handleDeleteClick = (product: Product) => {
  productToDelete.value = product
  isDeleteDialogOpen.value = true
}

// Eliminar producto
const handleDelete = async () => {
  if (!productToDelete.value) return

  try {
    const response = await fetch(
      `${API_URL}/products/${productToDelete.value.id}`,
      {
        method: 'DELETE',
      }
    )
    const result = await response.json()
    if (result.success) {
      await fetchProducts()
      isDeleteDialogOpen.value = false
      productToDelete.value = null
    } else {
      alert('Error al eliminar el producto')
    }
  } catch (error) {
    console.error('Error al eliminar producto:', error)
    alert('Error al eliminar el producto')
  }
}

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'USD',
  }).format(price)
}

const handleDialogChange = (open: boolean) => {
  isDialogOpen.value = open
  if (!open) {
    // Limpiar el formulario cuando se cierra el diálogo
    selectedProduct.value = null
    formData.value = {
      name: '',
      description: '',
      price: '',
      category: '',
      stock: '',
    }
  }
}

onMounted(() => {
  fetchProducts()
})
</script>

