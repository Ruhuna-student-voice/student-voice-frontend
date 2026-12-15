<?php

namespace App\Models;

use App\Mail\StudentUpdateMail;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

class OfficerComplaint extends Model
{
    public const DEAN_REVIEW_STATUSES = ['Escalated', 'Reopened'];

    protected $table = 'complaints';

    protected $guarded = [];

    public function scopeForOfficer($query, User $user)
    {
        return $query->where('type', match ($user->role) {
            'chairperson' => 'grievance',
            'dcsc' => 'complaint',
        });
    }

    public function isAwaitingDeanReview(): bool
    {
        return in_array($this->status, self::DEAN_REVIEW_STATUSES, true);
    }

    public function officerRole(): string
    {
        return $this->type === 'grievance' ? 'chairperson' : 'dcsc';
    }

    public function notifyStudent(string $message): void
    {
        DB::afterCommit(function () use ($message) {
            try {
                Mail::to($this->student->email)
                    ->send(new StudentUpdateMail($message, $this->reference));
            } catch (\Throwable $exception) {
                report($exception);
            }
        });
    }

    public function student()
    {
        return $this->belongsTo(Student::class);
    }

    public function files()
    {
        return $this->hasMany(ComplaintFile::class, 'complaint_id');
    }

    public function notes()
    {
        return $this->hasMany(InternalNote::class, 'complaint_id')->latest();
    }

    public function histories()
    {
        return $this->hasMany(StatusHistory::class, 'complaint_id')->latest();
    }
}
