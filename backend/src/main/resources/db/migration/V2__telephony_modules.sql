create table calls (
    id bigserial primary key,
    lead_id bigint references leads(lead_id),
    campaign_id bigint references campaigns(id),
    agent_id bigint references users(id),
    phone_number varchar(32) not null,
    start_time timestamptz,
    answer_time timestamptz,
    end_time timestamptz,
    duration bigint,
    recording_file varchar(255),
    call_status varchar(32) not null,
    ari_channel_id varchar(128),
    deleted boolean not null default false,
    created_at timestamptz not null,
    updated_at timestamptz not null
);

create table asterisk_events (
    id bigserial primary key,
    event_type varchar(80) not null,
    channel_id varchar(128),
    bridge_id varchar(128),
    received_at timestamptz not null,
    payload text not null
);

create table call_recordings (
    id bigserial primary key,
    call_id bigint references calls(id),
    file_path varchar(255) not null,
    duration bigint,
    size bigint,
    deleted boolean not null default false,
    created_at timestamptz not null,
    updated_at timestamptz not null
);

create table agent_states (
    id bigserial primary key,
    agent_id bigint not null references users(id),
    state varchar(32) not null,
    started_at timestamptz not null,
    ended_at timestamptz,
    duration bigint,
    deleted boolean not null default false,
    created_at timestamptz not null,
    updated_at timestamptz not null
);

create table call_queues (
    id bigserial primary key,
    queue_name varchar(120) not null unique,
    queue_type varchar(80),
    campaign_id bigint references campaigns(id),
    active boolean not null default true,
    deleted boolean not null default false,
    created_at timestamptz not null,
    updated_at timestamptz not null
);

create table queue_agents (
    id bigserial primary key,
    queue_id bigint not null references call_queues(id),
    agent_id bigint not null references users(id),
    active boolean not null default true,
    deleted boolean not null default false,
    created_at timestamptz not null,
    updated_at timestamptz not null,
    constraint uq_queue_agent unique(queue_id, agent_id)
);

create index idx_calls_status on calls(call_status);
create index idx_calls_agent_start on calls(agent_id, start_time);
create index idx_calls_campaign_start on calls(campaign_id, start_time);
create index idx_calls_lead on calls(lead_id);
create index idx_asterisk_events_type_received on asterisk_events(event_type, received_at);
create index idx_agent_states_agent_started on agent_states(agent_id, started_at);
create index idx_agent_states_open on agent_states(agent_id, ended_at) where ended_at is null;
