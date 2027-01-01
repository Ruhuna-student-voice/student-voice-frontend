<?php

namespace App\Providers;

use App\Models\InternalNote;
use App\Models\OfficerComplaint;
use App\Models\StatusHistory;
use App\Services\Voice;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        OfficerComplaint::updating(function ($c) {
            if ($c->isDirty('status')) {
                $c->resolved_at = in_array($c->status, Voice::CLOSED) ? now() : null;
            }
        });
        OfficerComplaint::updated(function ($c) {
            foreach (['priority', 'status', 'assigned_deputy_proctor_id'] as $field) {
                if ($c->wasChanged($field)) {
                    Voice::log($c->id, $field.' · '.$c->getOriginal($field).' → '.$c->$field);
                }
            }
        });
        StatusHistory::created(fn ($h) => Voice::log($h->complaint_id, $h->student_action ?: 'Case update'));
        InternalNote::created(fn ($n) => Voice::log($n->complaint_id, 'Internal note added'));
        InternalNote::deleted(fn ($n) => Voice::log($n->complaint_id, 'Internal note removed'));
    }
}
