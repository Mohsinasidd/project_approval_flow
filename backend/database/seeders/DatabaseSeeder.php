<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Project;
use App\Models\Approval;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Create Admin User
        $admin = User::create([
            'name' => 'Admin User',
            'email' => 'admin@example.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
        ]);

        // 2. Create Regular Users
        $users = [];
        for ($i = 1; $i <= 3; $i++) {
            $users[] = User::create([
                'name' => "Regular User $i",
                'email' => "user$i@example.com",
                'password' => Hash::make('password'),
                'role' => 'user',
            ]);
        }

        // 3. Create Basic Projects
        $statuses = ['pending', 'approved', 'rejected'];
        
        foreach ($users as $user) {
            for ($j = 1; $j <= 2; $j++) {
                $status = $statuses[array_rand($statuses)];
                
                $project = Project::create([
                    'user_id' => $user->id,
                    'title' => "Project Title " . Str::random(5),
                    'description' => "This is a detailed description for the project. It outlines the scope and deliverables.",
                    'status' => $status,
                ]);

                // If not pending, add an approval history
                if ($status !== 'pending') {
                    $project->approvals()->create([
                        'admin_id' => $admin->id,
                        'action' => $status,
                        'reason' => $status === 'approved' ? 'Meets criteria.' : 'Does not meet criteria.',
                    ]);
                }
            }
        }
    }
}
