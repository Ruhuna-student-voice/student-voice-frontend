<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Complaint extends Model
{
    // the fields we are allowed to save (committee_id is new)
    protected $fillable = ['reference', 'student_id', 'type', 'subject', 'description', 'status', 'committee_id'];

    // each case belongs to one student
    public function student()
    {
        return $this->belongsTo(Student::class);
    }

    // each case belongs to one committee
    public function committee()
    {
        return $this->belongsTo(Committee::class);
    }

    // each case can have many files
    public function files()
    {
        return $this->hasMany(ComplaintFile::class);
    }
}
