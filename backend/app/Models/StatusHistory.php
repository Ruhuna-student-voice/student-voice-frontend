<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StatusHistory extends Model
{
    protected $guarded = [];

    protected $casts = ['attachment_names' => 'array'];
}
