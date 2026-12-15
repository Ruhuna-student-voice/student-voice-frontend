<?php
namespace App\Mail;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class StudentUpdateMail extends Mailable
{
    use Queueable, SerializesModels;

    public $messageBody;
    public $reference;

    public function __construct($messageBody, $reference)
    {
        $this->messageBody = $messageBody;
        $this->reference = $reference;
    }

    public function build()
    {
        return $this->subject("Update on your Case: {$this->reference}")
                    ->html("<p>".e($this->messageBody)."</p><br><p>Thank you,<br>Student Voice Team</p>");
    }
}