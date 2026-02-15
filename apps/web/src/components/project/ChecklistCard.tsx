"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { STAGES } from "@/lib/constants"

export function ChecklistCard({ stageKey, checklist }: { stageKey: string, checklist: any }) {
    // Current stage checklist
    // Typically fetched from stage_checklists table based on current_stage
    // checklist is array of strings
    
    // For now we assume checklist is passed as prop
    let items: string[] = []
    if (checklist && checklist.length > 0) {
       // if string
       if (typeof checklist[0] === 'string') items = checklist
       else items = checklist.map((c: any) => c.item || JSON.stringify(c))
    }
    
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Aşama Kontrol Listesi: {STAGES[stageKey as keyof typeof STAGES]}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {items.map((item, idx) => (
             <div key={idx} className="flex items-center space-x-2">
                <Checkbox id={`check-${idx}`} disabled />
                <label
                    htmlFor={`check-${idx}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                    {item}
                </label>
            </div>
        ))}
        {items.length === 0 && <p className="text-sm text-muted-foreground">Bu aşama için liste tanımlanmamış.</p>}
      </CardContent>
    </Card>
  )
}
