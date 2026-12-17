package com.bilvion.focus;
import java.time.LocalDate;
public final class FocusWidgetStateTest {
    private static void reject(String day,int minutes,int goal,int sessions) {
        try { FocusWidgetState.of(true,day,minutes,goal,sessions); throw new AssertionError("accepted invalid state"); }
        catch (RuntimeException expected) { }
    }
    public static void main(String[] args) {
        var current = FocusWidgetState.of(true,"2026-12-16",125,120,3);
        assert current.isCurrent(LocalDate.of(2026,12,16));
        assert !current.isCurrent(LocalDate.of(2026,12,17));
        assert current.progress()==120;
        var disabled = FocusWidgetState.of(false,"invalid",125,120,3);
        assert !disabled.enabled && disabled.minutes==0 && disabled.sessions==0 && disabled.day.isEmpty();
        reject("2026-02-30",25,120,1);
        reject("2026-2-03",25,120,1);
        reject("2026-12-16",-1,120,1);
        reject("2026-12-16",25,0,1);
        reject("2026-12-16",25,1441,1);
        reject("2026-12-16",25,120,1000001);
        System.out.println("PASS FocusWidgetState date, progress, privacy, bounds");
    }
}
