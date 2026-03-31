<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $procedure = "
            DROP PROCEDURE IF EXISTS sp_approve_project;
            CREATE PROCEDURE sp_approve_project(IN p_project_id BIGINT, IN p_admin_id BIGINT)
            BEGIN
                DECLARE current_status VARCHAR(50);
                
                -- Start Transaction
                START TRANSACTION;
                
                -- Check current status
                SELECT status INTO current_status FROM projects WHERE id = p_project_id FOR UPDATE;
                
                IF current_status = 'pending' THEN
                    -- Update project status
                    UPDATE projects SET status = 'approved', updated_at = NOW() WHERE id = p_project_id;
                    
                    -- Insert into audit_logs
                    INSERT INTO audit_logs (project_id, user_id, action, metadata, created_at, updated_at) 
                    VALUES (p_project_id, p_admin_id, 'project_approved_via_sp', JSON_OBJECT('action', 'approved'), NOW(), NOW());
                    
                    COMMIT;
                ELSE
                    ROLLBACK;
                    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Project is not in pending state';
                END IF;
            END;
        ";

        DB::unprepared($procedure);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::unprepared("DROP PROCEDURE IF EXISTS sp_approve_project;");
    }
};
