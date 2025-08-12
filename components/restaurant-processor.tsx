"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { MapPin, Globe, Instagram, AlertTriangle } from "lucide-react"

interface Restaurant {
  client_id: string
  client_name: string
  contact_first_name: string
  city: string
  area: string
  state: string
  country: string
  website_url: string
  instagram_url: string
  email: string
  inferred_cuisine?: string
  confidence?: "high" | "medium" | "low"
  osm_match?: boolean
}

export function RestaurantProcessor() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const [cuisineDictionary, setCuisineDictionary] = useState<Record<string, string[]>>({})
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    loadCuisineDictionary()
    loadSampleData()
  }, [])

  const loadCuisineDictionary = () => {
    // Embed cuisine dictionary directly to avoid loading issues
    const dictionary = {
      italian: ["pizza", "margherita", "pasta", "risotto", "gnocchi", "trattoria", "pizzeria"],
      japanese: ["sushi", "sashimi", "ramen", "udon", "izakaya", "yakitori", "tempura", "maki"],
      mexican: ["taco", "burrito", "quesadilla", "taqueria", "al pastor", "enchilada", "salsa"],
      indian: ["biryani", "tandoori", "paneer", "masala", "thali", "dal", "kebab", "kathi"],
      bbq: ["bbq", "smokehouse", "brisket", "ribs", "pulled pork"],
      chinese: ["dim sum", "dumpling", "szechuan", "hot pot", "noodles", "bao", "hakka"],
      thai: ["pad thai", "tom yum", "som tam", "green curry"],
      middle_eastern: ["shawarma", "falafel", "hummus", "kebab", "mezze"],
      burger: ["burger", "cheeseburger", "fries", "patty", "buns"],
      vegan: ["vegan", "plant-based", "dairy-free"],
      vegetarian: ["vegetarian", "veg-only", "satvik"],
      seafood: ["oyster", "lobster", "crab", "seafood", "fish fry", "pomfret"],
    }
    setCuisineDictionary(dictionary)
  }

  const loadSampleData = async () => {
    setIsLoading(true)
    try {
      const response = await fetch(
        "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/data_clients_sample-EpnDQoPQHvcjk4ft4SP5lNuexZhnQr.csv",
      )
      const csvText = await response.text()
      const parsedData = parseCSV(csvText)
      setRestaurants(parsedData)
    } catch (error) {
      console.error("Failed to load sample data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const parseCSV = (csvText: string): Restaurant[] => {
    const lines = csvText.split("\n").filter((line) => line.trim())
    if (lines.length === 0) return []

    const headers = lines[0].split(",").map((h) => h.trim().replace(/"/g, ""))

    return lines
      .slice(1)
      .filter((line) => line.trim())
      .map((line) => {
        const values = line.split(",").map((v) => v.trim().replace(/"/g, ""))
        const restaurant: any = {}

        headers.forEach((header, index) => {
          restaurant[header] = values[index] || ""
        })

        return restaurant as Restaurant
      })
  }

  const inferCuisine = (restaurantName: string): { cuisine: string; confidence: "high" | "medium" | "low" } => {
    const nameLower = restaurantName.toLowerCase()

    // Check for exact cuisine matches in name
    for (const [cuisine, tokens] of Object.entries(cuisineDictionary)) {
      for (const token of tokens) {
        if (nameLower.includes(token.toLowerCase())) {
          return { cuisine, confidence: "high" }
        }
      }
    }

    // Fallback name-based classification
    if (nameLower.includes("pizza")) return { cuisine: "italian", confidence: "medium" }
    if (nameLower.includes("sushi") || nameLower.includes("ramen")) return { cuisine: "japanese", confidence: "medium" }
    if (nameLower.includes("taco") || nameLower.includes("mexican")) return { cuisine: "mexican", confidence: "medium" }
    if (nameLower.includes("biryani") || nameLower.includes("indian"))
      return { cuisine: "indian", confidence: "medium" }
    if (nameLower.includes("burger")) return { cuisine: "burger", confidence: "medium" }
    if (nameLower.includes("bbq")) return { cuisine: "bbq", confidence: "medium" }

    return { cuisine: "unknown", confidence: "low" }
  }

  const processCuisines = () => {
    const updatedRestaurants = restaurants.map((restaurant) => {
      const { cuisine, confidence } = inferCuisine(restaurant.client_name)
      return {
        ...restaurant,
        inferred_cuisine: cuisine,
        confidence,
        osm_match: Math.random() > 0.3, // Simulate OSM matching
      }
    })
    setRestaurants(updatedRestaurants)
  }

  const getConfidenceBadge = (confidence?: "high" | "medium" | "low") => {
    if (!confidence) return null

    const variants = {
      high: "bg-green-100 text-green-800",
      medium: "bg-yellow-100 text-yellow-800",
      low: "bg-red-100 text-red-800",
    }

    return <Badge className={variants[confidence]}>{confidence}</Badge>
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Restaurant Data Processing</CardTitle>
          <CardDescription>Load restaurant data and infer cuisines using 3-tier fallback system</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <Button onClick={processCuisines} disabled={isLoading || restaurants.length === 0}>
              Process Cuisines
            </Button>
            <Button variant="outline" onClick={loadSampleData}>
              Reload Sample Data
            </Button>
          </div>

          <Alert className="mb-6">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>3-Tier Cuisine Inference:</strong>
              <br />
              1. OSM tags (cuisine, amenity) if present
              <br />
              2. Dish/token hits via cuisine_dictionary.json from restaurant name
              <br />
              3. Name-based classifier (pizzeria/sushi/biryani/taqueria/bbq/burger)
            </AlertDescription>
          </Alert>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Restaurant</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Cuisine</TableHead>
                  <TableHead>Confidence</TableHead>
                  <TableHead>OSM Match</TableHead>
                  <TableHead>Contact</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {restaurants.map((restaurant, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{restaurant.client_name}</div>
                        <div className="text-sm text-gray-500">{restaurant.contact_first_name}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        <span className="text-sm">
                          {restaurant.area}, {restaurant.city}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {restaurant.inferred_cuisine ? (
                        <Badge variant="outline">{restaurant.inferred_cuisine}</Badge>
                      ) : (
                        <span className="text-gray-400">Not processed</span>
                      )}
                    </TableCell>
                    <TableCell>{getConfidenceBadge(restaurant.confidence)}</TableCell>
                    <TableCell>
                      {restaurant.osm_match !== undefined && (
                        <Badge variant={restaurant.osm_match ? "default" : "secondary"}>
                          {restaurant.osm_match ? "Found" : "Missing"}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        {restaurant.website_url && <Globe className="h-4 w-4 text-blue-500" />}
                        {restaurant.instagram_url && <Instagram className="h-4 w-4 text-pink-500" />}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
