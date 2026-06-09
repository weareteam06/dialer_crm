create table campaign_dialer_configs (
    id bigserial primary key,
    campaign_id bigint not null unique references campaigns(id),
    mode varchar(32) not null,
    distribution_strategy varchar(32) not null,
    state varchar(32) not null,
    max_attempts integer not null default 3,
    retry_delay_minutes integer not null default 60,
    safety_factor double precision not null default 0.85,
    max_abandon_rate double precision not null default 0.03,
    dial_ratio double precision not null default 1.0,
    start_cron varchar(120),
    stop_cron varchar(120),
    last_started_at timestamptz,
    last_stopped_at timestamptz,
    deleted boolean not null default false,
    created_at timestamptz not null,
    updated_at timestamptz not null
);

create table dialer_attempts (
    id bigserial primary key,
    lead_id bigint not null references leads(lead_id),
    campaign_id bigint not null references campaigns(id),
    agent_id bigint references users(id),
    call_id bigint references calls(id),
    attempt_number integer not null,
    scheduled_at timestamptz not null,
    attempted_at timestamptz,
    disposition_code varchar(32),
    completed boolean not null default false,
    deleted boolean not null default false,
    created_at timestamptz not null,
    updated_at timestamptz not null
);

create table agent_reservations (
    id bigserial primary key,
    agent_id bigint not null references users(id),
    campaign_id bigint not null references campaigns(id),
    lead_id bigint references leads(lead_id),
    status varchar(32) not null,
    reserved_at timestamptz not null,
    expires_at timestamptz not null,
    deleted boolean not null default false,
    created_at timestamptz not null,
    updated_at timestamptz not null
);

create table agent_skills (
    id bigserial primary key,
    agent_id bigint not null references users(id),
    skill varchar(80) not null,
    deleted boolean not null default false,
    created_at timestamptz not null,
    updated_at timestamptz not null,
    constraint uq_agent_skill unique(agent_id, skill)
);

create table lead_skills (
    id bigserial primary key,
    lead_id bigint not null references leads(lead_id),
    skill varchar(80) not null,
    deleted boolean not null default false,
    created_at timestamptz not null,
    updated_at timestamptz not null,
    constraint uq_lead_skill unique(lead_id, skill)
);

create table call_dispositions (
    id bigserial primary key,
    call_id bigint not null references calls(id),
    lead_id bigint not null references leads(lead_id),
    agent_id bigint references users(id),
    code varchar(32) not null,
    notes text,
    callback_at timestamptz,
    deleted boolean not null default false,
    created_at timestamptz not null,
    updated_at timestamptz not null
);

create index idx_campaign_dialer_state on campaign_dialer_configs(state);
create index idx_dialer_attempts_schedule on dialer_attempts(campaign_id, scheduled_at, completed);
create index idx_dialer_attempts_lead on dialer_attempts(lead_id);
create index idx_agent_reservations_agent_status on agent_reservations(agent_id, status, expires_at);
create index idx_call_dispositions_code on call_dispositions(code);
create index idx_agent_skills_skill on agent_skills(skill);
create index idx_lead_skills_skill on lead_skills(skill);
