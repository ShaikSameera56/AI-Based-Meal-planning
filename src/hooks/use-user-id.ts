"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { v4 as uuidv4 } from "uuid"

/**
 * Hook to get the current user ID.
 *
 * Priority:
 * 1. Supabase authenticated user
 * 2. Local storage generated ID
 */

export function useUserId() {

  const [userId, setUserId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {

    const initUser = async () => {

      try {

        const { data } = await supabase.auth.getUser()

        if (data?.user?.id) {

          const uid = data.user.id

          setUserId(uid)
          localStorage.setItem("mealplan_user_id", uid)

        } else {

          let storedId = localStorage.getItem("mealplan_user_id")

          if (!storedId) {

            storedId = uuidv4()
            localStorage.setItem("mealplan_user_id", storedId)

          }

          setUserId(storedId)

        }

      } catch (error) {

        console.error("Error retrieving user:", error)

        let storedId = localStorage.getItem("mealplan_user_id")

        if (!storedId) {

          storedId = uuidv4()
          localStorage.setItem("mealplan_user_id", storedId)

        }

        setUserId(storedId)

      } finally {

        setLoading(false)

      }

    }

    initUser()

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {

      if (session?.user?.id) {

        const uid = session.user.id

        setUserId(uid)
        localStorage.setItem("mealplan_user_id", uid)

      }

    })

    return () => {

      listener.subscription.unsubscribe()

    }

  }, [])

  return { userId, loading }

}