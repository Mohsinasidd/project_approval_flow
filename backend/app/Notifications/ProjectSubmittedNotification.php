<?php

namespace App\Notifications;

use App\Models\Project;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ProjectSubmittedNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public $project;

    public function __construct(Project $project)
    {
        $this->project = $project;
    }

    public function via($notifiable): array
    {
        return ['mail'];
    }

    public function toMail($notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Project Submitted: ' . $this->project->title)
            ->greeting('Hello ' . $notifiable->name . ',')
            ->line('Your project "' . $this->project->title . '" has been successfully submitted and is now pending review.')
            ->line('You can check the status on your dashboard.')
            ->action('View Dashboard', config('app.frontend_url') . '/dashboard')
            ->line('Thank you for using ProjectFlow!');
    }
}
