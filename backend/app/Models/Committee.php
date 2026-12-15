<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Committee extends Model
{
    // the fields we are allowed to save
    protected $fillable = ['type', 'name', 'chair_name', 'email'];

    // one committee has many cases
    public function complaints()
    {
        return $this->hasMany(Complaint::class);
    }
}