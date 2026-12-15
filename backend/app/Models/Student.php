<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class Student extends Authenticatable
{
    use HasApiTokens;

    protected $fillable = ['reg_no', 'full_name', 'email', 'phone', 'email_verified_at'];

    protected $casts = ['email_verified_at' => 'datetime'];

    public function otps()
    {
        return $this->hasMany(OtpCode::class);
    }

    public function complaints()
    {
        return $this->hasMany(Complaint::class);
    }
}
