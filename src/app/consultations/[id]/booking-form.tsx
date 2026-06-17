"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { bookConsultation } from "@/app/actions/booking";
import { Loader2, Coins, Calendar, Clock, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { format, addDays, startOfToday } from "date-fns";
import { useRouter } from "next/navigation";

interface BookingFormProps {
  consultantId: string;
  availabilities: any[];
  price: number;
  balance: number;
}

const DAYS_ENUM = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];

export function BookingForm({ consultantId, availabilities, price, balance }: BookingFormProps) {
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const router = useRouter();

  // Filter slots for the selected date
  const getSlotsForDate = () => {
    if (!selectedDate) return [];
    const dateObj = new Date(selectedDate);
    const dayName = DAYS_ENUM[dateObj.getDay()];
    
    const dayAvails = availabilities.filter(a => a.dayOfWeek === dayName);
    
    // For simplicity, we just show the ranges. In a real app, we'd split into 30/60min chunks.
    return dayAvails.map(a => ({
      label: `${a.startTime} - ${a.endTime}`,
      value: a.startTime
    }));
  };

  const slots = getSlotsForDate();

  const handleBook = async () => {
    if (!selectedDate || !selectedSlot) {
      toast.error("Please select both a date and a time.");
      return;
    }

    if (balance < price) {
      toast.error("Insufficient balance. Please refill your wallet.");
      return;
    }

    setLoading(true);
    
    // Combine date and time
    const scheduledAt = new Date(`${selectedDate}T${selectedSlot}:00`);

    const res = await bookConsultation({
      consultantId,
      scheduledAt,
      paymentMethod: "COINS"
    });

    setLoading(false);

    if ("error" in res) {
      toast.error(res.error);
    } else {
      setIsSuccess(true);
      toast.success("Consultation booked successfully!");
      setTimeout(() => {
        router.push("/consumer/consultations");
      }, 3000);
    }
  };

  if (isSuccess) {
    return (
      <div className="py-12 text-center space-y-6 animate-in fade-in zoom-in duration-500">
        <div className="w-20 h-20 bg-green-500/10 text-green-600 rounded-full mx-auto flex items-center justify-center">
          <CheckCircle2 className="w-12 h-12" />
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-black uppercase tracking-tight">Booking Confirmed</h2>
          <p className="text-muted-foreground font-medium">Your session has been successfully scheduled. Redirecting you to your consultations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-3">
          <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <Calendar className="w-3 h-3 text-primary" />
            Pick Session Date
          </Label>
          <Input 
            type="date" 
            min={format(addDays(startOfToday(), 1), "yyyy-MM-dd")}
            value={selectedDate}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              setSelectedSlot("");
            }}
            className="rounded-xl h-14 bg-muted/30 border-subtle focus:bg-background transition-all"
          />
        </div>

        <div className="space-y-3">
          <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <Clock className="w-3 h-3 text-primary" />
            Available Intervals
          </Label>
          <Select disabled={!selectedDate || slots.length === 0} value={selectedSlot} onValueChange={(val) => val && setSelectedSlot(val)}>
            <SelectTrigger className="rounded-xl h-14 bg-muted/30 border-subtle focus:bg-background transition-all">
              <SelectValue placeholder={!selectedDate ? "Select date first" : slots.length === 0 ? "No slots this day" : "Select time slot"} />
            </SelectTrigger>
            <SelectContent className="rounded-2xl border-subtle shadow-2xl">
              {slots.map((slot, i) => (
                <SelectItem key={i} value={slot.value}>{slot.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {!selectedDate && (
            <p className="text-[10px] text-muted-foreground italic px-1">Select a date to view this specialist's active hours.</p>
          )}
        </div>
      </div>

      <div className="p-8 bg-muted/20 rounded-3xl border border-subtle space-y-6">
        <div className="flex justify-between items-center">
          <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Session Investment</p>
          <div className="flex items-center gap-2 text-primary font-black">
            <Coins className="w-5 h-5" />
            <span className="text-2xl">{price} S-Coins</span>
          </div>
        </div>

        <div className="flex justify-between items-center pt-4 border-t border-subtle">
          <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Payment Method</p>
          <Badge variant="secondary" className="rounded-full bg-primary/10 text-primary border-none font-bold py-1 px-4">
            DEDUCT FROM WALLET
          </Badge>
        </div>

        {balance < price && (
          <div className="p-4 bg-destructive/10 rounded-2xl border border-destructive/20 flex gap-3 text-destructive text-sm font-bold animate-in fade-in slide-in-from-top-1">
            <Coins className="w-5 h-5 shrink-0" />
            <p>You need {price - balance} more coins to book this session.</p>
          </div>
        )}

        <Button 
          disabled={loading || balance < price || !selectedDate || !selectedSlot} 
          onClick={handleBook}
          className="w-full h-16 rounded-2xl font-black uppercase tracking-widest text-lg shadow-2xl shadow-primary/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : "Confirm and Pay"}
        </Button>
      </div>

      <p className="text-[10px] text-center text-muted-foreground font-medium uppercase tracking-tight">
        By confirming, you agree to our terms of virtual consultation service.
      </p>
    </div>
  );
}
