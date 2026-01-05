-- =============================================
-- OPTIMIZED VIEWS FOR FRONTEND DATA AGGREGATION
-- =============================================

-- View: Asset Register Grid (Optimized for frontend table)
CREATE OR REPLACE VIEW v_asset_register_grid AS
SELECT 
    a.id,
    a.asset_code,
    a.asset_name,
    ac.category_name,
    l.location_hierarchy,
    CONCAT(c.first_name, ' ', c.last_name) AS custodian_name,
    a.acquisition_cost,
    a.net_book_value,
    a.status,
    a.condition,
    DATE_FORMAT(a.acquisition_date, '%Y-%m-%d') AS acquisition_date,
    a.qr_code_url,
    -- Computed fields for frontend
    TIMESTAMPDIFF(YEAR, a.acquisition_date, CURRENT_DATE) AS age_years,
    ROUND((a.accumulated_depreciation / a.acquisition_cost) * 100, 2) AS depreciation_percentage,
    -- Status badges
    CASE 
        WHEN a.status = 'active' THEN 'success'
        WHEN a.status = 'disposed' THEN 'destructive'
        WHEN a.status = 'missing' THEN 'destructive'
        ELSE 'secondary'
    END AS status_variant
FROM assets a
LEFT JOIN asset_categories ac ON a.category_id = ac.id
LEFT JOIN locations l ON a.location_id = l.id
LEFT JOIN custodians c ON a.custodian_id = c.id;

-- View: Dashboard KPI Cards
CREATE OR REPLACE VIEW v_dashboard_kpis AS
SELECT 
    'total_assets' AS metric,
    COUNT(*) AS value,
    'Active Assets' AS label,
    '+12%' AS change,
    'up' AS trend
FROM assets WHERE status IN ('active', 'in_use')
UNION ALL
SELECT 
    'total_nbv',
    CAST(SUM(net_book_value) AS SIGNED),
    'Net Book Value',
    '+8%',
    'up'
FROM assets WHERE status IN ('active', 'in_use')
UNION ALL
SELECT 
    'accumulated_depreciation',
    CAST(SUM(accumulated_depreciation) AS SIGNED),
    'Accumulated Depreciation',
    '+15%',
    'up'
FROM assets WHERE is_depreciable = TRUE
UNION ALL
SELECT 
    'under_maintenance',
    COUNT(*),
    'Under Maintenance',
    '-5%',
    'down'
FROM assets WHERE status = 'under_maintenance';

-- View: Real-time Verification Progress (for live updates)
CREATE OR REPLACE VIEW v_realtime_verification_status AS
SELECT 
    ve.id,
    ve.exercise_name,
    COUNT(DISTINCT vr.id) AS total_scanned,
    SUM(CASE WHEN vr.verification_status = 'verified' THEN 1 ELSE 0 END) AS verified,
    SUM(CASE WHEN vr.verification_status = 'missing' THEN 1 ELSE 0 END) AS missing,
    SUM(CASE WHEN vr.verification_status = 'misplaced' THEN 1 ELSE 0 END) AS misplaced,
    ROUND((SUM(CASE WHEN vr.verification_status = 'verified' THEN 1 ELSE 0 END) / COUNT(DISTINCT vr.id)) * 100, 1) AS completion_percentage,
    ve.status AS exercise_status,
    -- Latest activity for real-time feed
    MAX(vr.verified_at) AS last_activity
FROM verification_exercises ve
LEFT JOIN verification_records vr ON ve.id = vr.exercise_id
GROUP BY ve.id, ve.exercise_name, ve.status;

-- View: Approval Queue Unified
CREATE OR REPLACE VIEW v_approval_queue_unified AS
SELECT 
    'disposal' AS type,
    d.id,
    CONCAT('DR-', LPAD(d.id, 6, '0')) AS request_code,
    a.asset_code,
    a.asset_name,
    a.net_book_value AS amount,
    d.disposal_type AS sub_type,
    d.initiated_at AS submitted_at,
    fn_get_user_fullname(d.initiated_by) AS submitted_by,
    d.approval_status,
    DATEDIFF(CURRENT_DATE, DATE(d.initiated_at)) AS days_pending
FROM disposals d
INNER JOIN assets a ON d.asset_id = a.id
WHERE d.approval_status = 'pending'

UNION ALL

SELECT 
    'transfer',
    t.id,
    CONCAT('TR-', LPAD(t.id, 6, '0')),
    a.asset_code,
    a.asset_name,
    a.net_book_value,
    t.transfer_type,
    t.initiated_at,
    fn_get_user_fullname(t.initiated_by),
    t.approval_status,
    DATEDIFF(CURRENT_DATE, DATE(t.initiated_at))
FROM transfers t
INNER JOIN assets a ON t.asset_id = a.id
WHERE t.approval_status = 'pending'

UNION ALL

SELECT 
    'revaluation',
    r.id,
    CONCAT('RV-', LPAD(r.id, 6, '0')),
    a.asset_code,
    a.asset_name,
    r.new_fair_value,
    r.valuation_method,
    r.valuation_date,
    fn_get_user_fullname(r.initiated_by),
    r.approval_status,
    DATEDIFF(CURRENT_DATE, DATE(r.valuation_date))
FROM revaluations r
INNER JOIN assets a ON r.asset_id = a.id
WHERE r.approval_status = 'pending';

-- View: Search Autocomplete Results
CREATE OR REPLACE VIEW v_search_autocomplete AS
SELECT 
    'asset' AS result_type,
    a.id,
    a.asset_code AS code,
    a.asset_name AS name,
    ac.category_name AS category,
    l.location_hierarchy AS location,
    a.net_book_value AS value
FROM assets a
LEFT JOIN asset_categories ac ON a.category_id = ac.id
LEFT JOIN locations l ON a.location_id = l.id
WHERE a.status IN ('active', 'in_use')

UNION ALL

SELECT 
    'custodian',
    c.id,
    NULL,
    CONCAT(c.first_name, ' ', c.last_name),
    d.department_name,
    NULL,
    NULL
FROM custodians c
LEFT JOIN departments d ON c.department_id = d.id
WHERE c.is_active = TRUE

UNION ALL

SELECT 
    'location',
    l.id,
    NULL,
    l.location_hierarchy,
    NULL,
    NULL,
    NULL
FROM locations l
WHERE l.is_active = TRUE;

-- Create materialized view for IPSAS PPE Schedule (refresh daily)
CREATE TABLE mv_ipsas_ppe_schedule AS
SELECT 
    ac.id AS category_id,
    ac.category_name,
    -- Opening Balance
    COALESCE(SUM(CASE 
        WHEN a.acquisition_date < DATE_SUB(CURRENT_DATE, INTERVAL 1 YEAR)
        THEN a.acquisition_cost 
        ELSE 0 
    END), 0) AS opening_balance,
    -- Additions
    COALESCE(SUM(CASE 
        WHEN a.acquisition_date >= DATE_SUB(CURRENT_DATE, INTERVAL 1 YEAR)
        THEN a.acquisition_cost 
        ELSE 0 
    END), 0) AS additions,
    -- Disposals
    COALESCE(SUM(CASE 
        WHEN a.status = 'disposed' 
        AND a.disposal_date >= DATE_SUB(CURRENT_DATE, INTERVAL 1 YEAR)
        THEN a.acquisition_cost 
        ELSE 0 
    END), 0) AS disposals,
    -- Transfers (net)
    0 AS transfers_net,
    -- Revaluations
    COALESCE((SELECT SUM(r.revaluation_surplus)
        FROM revaluations r
        INNER JOIN assets a2 ON r.asset_id = a2.id
        WHERE a2.category_id = ac.id
        AND r.approval_status = 'approved'
        AND r.approved_at >= DATE_SUB(CURRENT_DATE, INTERVAL 1 YEAR)
    ), 0) AS revaluations,
    -- Impairments
    COALESCE((SELECT SUM(i.impairment_loss)
        FROM impairments i
        INNER JOIN assets a3 ON i.asset_id = a3.id
        WHERE a3.category_id = ac.id
        AND i.impairment_date >= DATE_SUB(CURRENT_DATE, INTERVAL 1 YEAR)
    ), 0) AS impairments,
    -- Depreciation
    COALESCE(SUM(a.accumulated_depreciation), 0) AS depreciation,
    -- Closing Balance
    COALESCE(SUM(a.acquisition_cost), 0) AS closing_balance_cost,
    COALESCE(SUM(a.net_book_value), 0) AS closing_balance_nbv,
    CURRENT_TIMESTAMP AS last_updated
FROM asset_categories ac
LEFT JOIN assets a ON ac.id = a.category_id
GROUP BY ac.id, ac.category_name;

-- Indexes for materialized view
CREATE INDEX idx_mv_ipsas_category ON mv_ipsas_ppe_schedule(category_id);
CREATE INDEX idx_mv_ipsas_updated ON mv_ipsas_ppe_schedule(last_updated);
