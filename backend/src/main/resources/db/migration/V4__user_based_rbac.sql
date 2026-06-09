create table user_permissions (
    id bigserial primary key,
    user_id bigint not null references users(id),
    permission varchar(80) not null,
    deleted boolean not null default false,
    created_at timestamptz not null,
    updated_at timestamptz not null,
    constraint uq_user_permission unique(user_id, permission)
);

create index idx_user_permissions_user on user_permissions(user_id);
