create table users (
    id bigserial primary key,
    username varchar(120) not null unique,
    email varchar(160) not null unique,
    password varchar(255) not null,
    role varchar(32) not null,
    active boolean not null default true,
    deleted boolean not null default false,
    created_at timestamptz not null,
    updated_at timestamptz not null
);

create table refresh_tokens (
    id bigserial primary key,
    token varchar(512) not null unique,
    user_id bigint not null references users(id),
    expires_at timestamptz not null,
    revoked boolean not null default false
);

create table customers (
    id bigserial primary key,
    first_name varchar(80) not null,
    last_name varchar(80) not null,
    mobile varchar(32) not null,
    alternate_mobile varchar(32),
    email varchar(160),
    city varchar(80),
    state varchar(80),
    source varchar(80),
    remarks text,
    deleted boolean not null default false,
    created_at timestamptz not null,
    updated_at timestamptz not null
);

create table campaigns (
    id bigserial primary key,
    campaign_name varchar(140) not null,
    campaign_type varchar(80) not null,
    active boolean not null default true,
    start_date date,
    end_date date,
    deleted boolean not null default false,
    created_at timestamptz not null,
    updated_at timestamptz not null
);

create table leads (
    lead_id bigserial primary key,
    customer_id bigint not null references customers(id),
    campaign_id bigint not null references campaigns(id),
    status varchar(32) not null,
    priority varchar(32) not null,
    assigned_agent_id bigint references users(id),
    followup_date timestamptz,
    notes text,
    deleted boolean not null default false,
    created_at timestamptz not null,
    updated_at timestamptz not null
);

create table call_logs (
    call_id varchar(64) primary key,
    phone_number varchar(32) not null,
    status varchar(32) not null,
    agent_id bigint references users(id),
    deleted boolean not null default false,
    created_at timestamptz not null,
    updated_at timestamptz not null
);

create index idx_customers_mobile on customers(mobile);
create index idx_leads_status on leads(status);
create index idx_leads_assigned_agent on leads(assigned_agent_id);
create index idx_leads_followup_date on leads(followup_date);
create index idx_call_logs_agent_created on call_logs(agent_id, created_at);
