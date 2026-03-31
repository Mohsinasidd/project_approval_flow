<?php

namespace App\Notifications;

use App\Models\Project;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ProjectStatusNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public $project;
    public $statusAction;
    public $reason;

    public function __construct(Project $project, string $statusAction, string $reason = null)
    {
        $this->project = $project;
        $this->statusAction = $statusAction; // 'approved' or 'rejected'
        $this->reason = $reason;
    }

    public function via($notifiable): array
    {
        return ['mail'];
    }

    public function toMail($notifiable): MailMessage
    {
        $message = (new MailMessage)
            ->subject('Update: Your project was ' . $this->statusAction)
            ->greeting('Hello ' . $notifiable->name . ',')
            ->line('The status of your project "' . $this->project->title . '" has changed.')
            ->line('**Current Status:** ' . strtoupper($this->statusAction))
            ->line('**Timestamp:** ' . now()->format('Y-m-d H:i:s'));

        if ($this->reason) {
            $message->line('**Reason/Feedback:** ' . $this->reason);
        }

        return $message
            ->action('View Project Details', config('app.frontend_url') . '/dashboard')
            ->line('If you have any questions, please contact the admin team.');
    }
}
