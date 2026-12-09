import { useState, useEffect } from 'react'
import { db } from '../firebase'
import { ref, onValue, push, update, remove, serverTimestamp } from 'firebase/database'
import toast from 'react-hot-toast'

const CLIENTES_REF = 'clientes'

export function useClientes() {
  const [clientes, setClientes] = useState([])
  const [loading, setLoading] = useState(true)

  // ─── Escucha en tiempo real ───────────────────────────
  useEffect(() => {
    const dbRef = ref(db, CLIENTES_REF)
    const unsubscribe = onValue(dbRef, (snapshot) => {
      const data = snapshot.val()
      if (data) {
        const lista = Object.entries(data).map(([id, valor]) => ({
          id,
          ...valor,
        }))
        // Ordenar por createdAt descendente
        lista.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
        setClientes(lista)
      } else {
        setClientes([])
      }
      setLoading(false)
    }, (error) => {
      console.error('Error al leer clientes:', error)
      toast.error('Error al cargar los clientes')
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  // ─── Agregar ──────────────────────────────────────────
  const agregarCliente = async (datos) => {
    try {
      const dbRef = ref(db, CLIENTES_REF)
      const nuevo = {
        ...datos,
        estado: datos.estado || 'Pendiente',
        createdAt: serverTimestamp(),
      }
      await push(dbRef, nuevo)
      toast.success('Cliente agregado correctamente')
      return true
    } catch (error) {
      console.error('Error al agregar cliente:', error)
      toast.error('Error al agregar el cliente')
      return false
    }
  }

  // ─── Editar ───────────────────────────────────────────
  const editarCliente = async (id, datos) => {
    try {
      const dbRef = ref(db, `${CLIENTES_REF}/${id}`)
      await update(dbRef, { ...datos, updatedAt: serverTimestamp() })
      toast.success('Cliente actualizado')
      return true
    } catch (error) {
      console.error('Error al editar cliente:', error)
      toast.error('Error al actualizar el cliente')
      return false
    }
  }

  // ─── Borrar ───────────────────────────────────────────
  const borrarCliente = async (id) => {
    try {
      const dbRef = ref(db, `${CLIENTES_REF}/${id}`)
      await remove(dbRef)
      toast.success('Cliente eliminado')
      return true
    } catch (error) {
      console.error('Error al borrar cliente:', error)
      toast.error('Error al eliminar el cliente')
      return false
    }
  }

  return { clientes, loading, agregarCliente, editarCliente, borrarCliente }
}
