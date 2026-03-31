<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class ProjectResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id'          => $this->id,
            'title'       => $this->title,
            'description' => $this->description,
            'status'      => $this->status,
            'file_url'    => $this->file_path ? asset('storage/' . $this->file_path) : null,
            'created_at'  => $this->created_at->format('M d, Y H:i:s'),
            'updated_at'  => $this->updated_at->diffForHumans(),
            
            // Submitter details
            'submitter'   => $this->whenLoaded('user', function() {
                return [
                    'id'    => $this->user->id,
                    'name'  => $this->user->name,
                    'email' => $this->user->email,
                ];
            }),
            
            // Approval History
            'history'     => $this->whenLoaded('approvals', function() {
                return collect($this->approvals)->map(function($app) {
                    return [
                        'action' => $app->action,
                        'reason' => $app->reason,
                        'admin'  => $app->admin->name,
                        'date'   => $app->created_at->format('M d, Y'),
                    ];
                });
            }),
        ];
    }
}
