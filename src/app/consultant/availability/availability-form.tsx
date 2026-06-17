"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Trash2, Plus, Loader2, Save, Calendar } from "lucide-react";
import { saveAvailability } from "@/app/actions/consultations";
import { toast } from "sonner";

const DAYS = [
  "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"
];

export function AvailabilityForm({ initialAvailabilities }: { initialAvailabilities: any[] }) {
  const [availabilities, setAvailabilities] = useState(initialAvailabilities || []);
  const [loading, setLoading] = useState(false);

  const addRow = () => {
    setAvailabilities([...availabilities, { dayOfWeek: "MONDAY", startTime: "09:00", endTime: "17:00" }]);
  };

  const removeRow = (index: number) => {
    setAvailabilities(availabilities.filter((_, i) => i !== index));
  };

  const updateRow = (index: number, field: string, value: string) => {
    const newAvail = [...availabilities];
    newAvail[index] = { ...newAvail[index], [field]: value };
    setAvailabilities(newAvail);
  };

  const handleSave = async () => {
    setLoading(true);
    const res = await saveAvailability(availabilities);
    setLoading(false);

    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success("Schedule updated successfully.");
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-subtle overflow-hidden">
        <CardContent className="p-0">
          <div className="bg-muted/30 p-4 border-b border-subtle flex justify-between items-center">
            <span className="text-xs font-black uppercase tracking-widest text-muted-foreground">Active Schedule Blocks</span>
            <Button onClick={addRow} size="sm" variant="outline" className="rounded-xl font-bold uppercase tracking-widest text-[10px] gap-2 h-8">
              <Plus className="w-3 h-3" />
              Add Block
            </Button>
          </div>

          <div className="divide-y divide-subtle">
            {availabilities.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground italic text-sm">
                No availability set. You won't appear in the booking directory.
              </div>
            ) : (
              availabilities.map((avail, index) => (
                <div key={index} className="p-4 flex flex-col md:flex-row items-center gap-4 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="w-full md:w-1/3">
                    <Select 
                      value={avail.dayOfWeek} 
                      onValueChange={(val: string | null) => updateRow(index, "dayOfWeek", val || "MONDAY")}
                    >


                      <SelectTrigger className="rounded-xl bg-background border-subtle h-11">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl border-subtle shadow-2xl">
                        {DAYS.map(day => (
                          <SelectItem key={day} value={day}>{day}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="flex items-center gap-3 w-full md:w-auto">
                    <Input 
                      type="time" 
                      value={avail.startTime} 
                      onChange={(e) => updateRow(index, "startTime", e.target.value)}
                      className="rounded-xl bg-background border-subtle h-11"
                    />
                    <span className="text-muted-foreground font-black text-xs uppercase">to</span>
                    <Input 
                      type="time" 
                      value={avail.endTime} 
                      onChange={(e) => updateRow(index, "endTime", e.target.value)}
                      className="rounded-xl bg-background border-subtle h-11"
                    />
                  </div>

                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => removeRow(index)}
                    className="text-destructive hover:bg-destructive/10 rounded-xl ml-auto"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end pt-4">
        <Button 
          disabled={loading} 
          onClick={handleSave}
          className="rounded-xl h-14 px-8 font-black uppercase tracking-widest gap-3 shadow-xl shadow-primary/20"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
            <>
              <Save className="w-5 h-5" />
              Publish Schedule
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
