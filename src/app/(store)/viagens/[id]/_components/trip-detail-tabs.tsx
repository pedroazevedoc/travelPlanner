"use client"

import { Calendar, ListChecks, Wallet } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { TripDetailData } from "../data-access/get-trip-detail"
import { ChecklistSection } from "./checklist-section"
import { ExpensesSection } from "./expenses-section"
import { ItinerarySection } from "./itinerary-section"

export interface TripDetailTabsProps {
  trip: TripDetailData
}

export function TripDetailTabs({ trip }: TripDetailTabsProps) {
  return (
    <Tabs defaultValue="itinerary" className="gap-5">
      <TabsList className="w-full sm:w-fit">
        <TabsTrigger value="itinerary">
          <Calendar aria-hidden="true" />
          <span>Roteiro</span>
          <Badge variant="secondary">{trip.itineraryItems.length}</Badge>
        </TabsTrigger>
        <TabsTrigger value="checklist">
          <ListChecks aria-hidden="true" />
          <span>Checklist</span>
          <Badge variant="secondary">{trip.checklistItems.length}</Badge>
        </TabsTrigger>
        <TabsTrigger value="expenses">
          <Wallet aria-hidden="true" />
          <span>Despesas</span>
          <Badge variant="secondary">{trip.expenses.length}</Badge>
        </TabsTrigger>
      </TabsList>

      <TabsContent value="itinerary">
        <ItinerarySection
          tripId={trip.id}
          defaultDayDate={trip.startDate}
          items={trip.itineraryItems}
        />
      </TabsContent>

      <TabsContent value="checklist">
        <ChecklistSection tripId={trip.id} items={trip.checklistItems} />
      </TabsContent>

      <TabsContent value="expenses">
        <ExpensesSection
          tripId={trip.id}
          budgetCents={trip.budgetCents}
          tripCurrency={trip.currency}
          defaultSpentAt={trip.startDate}
          expenses={trip.expenses}
        />
      </TabsContent>
    </Tabs>
  )
}
