<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DeanDecision extends Model
{
    protected $fillable = ['complaint_id', 'decided_by', 'decision', 'rationale', 'outcome'];
}
