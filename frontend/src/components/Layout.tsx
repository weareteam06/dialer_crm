import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Breadcrumbs,
  Button,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
  alpha,
} from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import GroupIcon from "@mui/icons-material/Group";
import ContactsIcon from "@mui/icons-material/Contacts";
import CampaignIcon from "@mui/icons-material/Campaign";
import AssignmentIcon from "@mui/icons-material/Assignment";
import DialpadIcon from "@mui/icons-material/Dialpad";
import LogoutIcon from "@mui/icons-material/Logout";
import HeadsetMicIcon from "@mui/icons-material/HeadsetMic";
import AssessmentIcon from "@mui/icons-material/Assessment";
import SettingsIcon from "@mui/icons-material/Settings";
import HistoryIcon from "@mui/icons-material/History";
import MenuOpenIcon from "@mui/icons-material/MenuOpen";
import MenuIcon from "@mui/icons-material/Menu";
import NotificationsIcon from "@mui/icons-material/Notifications";
import SearchIcon from "@mui/icons-material/Search";
import BoltIcon from "@mui/icons-material/Bolt";
import { motion } from "framer-motion";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { MouseEvent, useMemo, useState } from "react";
import { authApi } from "../api/endpoints";
import { useAuthStore } from "../store/authStore";
import { palette } from "../theme";

const expandedWidth = 264;
const collapsedWidth = 82;

const nav = [
  { to: "/", label: "Dashboard", icon: <DashboardIcon /> },
  { to: "/customers", label: "CRM", icon: <ContactsIcon /> },
  { to: "/leads", label: "Leads", icon: <AssignmentIcon /> },
  { to: "/campaigns", label: "Campaigns", icon: <CampaignIcon /> },
  { to: "/dialpad", label: "Dialer", icon: <DialpadIcon /> },
  { to: "/recordings", label: "Call History", icon: <HistoryIcon /> },
  { to: "/reports", label: "Reports", icon: <AssessmentIcon /> },
  { to: "/users", label: "Users", icon: <GroupIcon />, adminOnly: true },
  { to: "/supervisor", label: "Supervisor", icon: <HeadsetMicIcon /> },
  { to: "/rbac", label: "Settings", icon: <SettingsIcon />, adminOnly: true },
];

export default function Layout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, refreshToken, clearAuth } = useAuthStore();
  const [collapsed, setCollapsed] = useState(false);
  const [profileAnchor, setProfileAnchor] = useState<null | HTMLElement>(null);
  const [notificationAnchor, setNotificationAnchor] =
    useState<null | HTMLElement>(null);
  const width = collapsed ? collapsedWidth : expandedWidth;

  const active = useMemo(
    () =>
      nav.find((item) => pathname === item.to) ||
      nav.find((item) => pathname.startsWith(item.to) && item.to !== "/") ||
      nav[0],
    [pathname],
  );

  const logout = async () => {
    if (refreshToken) await authApi.logout(refreshToken).catch(() => undefined);
    clearAuth();
    navigate("/login");
  };

  const openProfile = (event: MouseEvent<HTMLElement>) =>
    setProfileAnchor(event.currentTarget);
  const openNotifications = (event: MouseEvent<HTMLElement>) =>
    setNotificationAnchor(event.currentTarget);

  return (
    <Box sx={{ display: "flex", height: "100vh", bgcolor: palette.background }}>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          zIndex: 1300,
          borderBottom: `1px solid ${palette.border}`,
          bgcolor: "rgba(255,255,255,0.86)",
          color: palette.text,
          backdropFilter: "blur(16px)",
        }}
      >
        <Toolbar sx={{ minHeight: 72, gap: 2 }}>
          <Stack
            direction="row"
            alignItems="center"
            spacing={1.5}
            sx={{ minWidth: 0, flexShrink: 0 }}
          >
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: 2.5,
                display: "grid",
                placeItems: "center",
                color: "#fff",
                background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                boxShadow: `0 12px 24px ${alpha(palette.primary, 0.25)}`,
              }}
            >
              <BoltIcon />
            </Box>
            {!collapsed && (
              <Box>
                <Typography variant="subtitle1" fontWeight={800}>
                  Contact Center CRM
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Enterprise calling workspace
                </Typography>
              </Box>
            )}
          </Stack>

          <IconButton
            onClick={() => setCollapsed((value) => !value)}
            sx={{ border: `1px solid ${palette.border}` }}
          >
            {collapsed ? <MenuIcon /> : <MenuOpenIcon />}
          </IconButton>

          <Box sx={{ flexGrow: 1 }}>
            <Breadcrumbs separator="/" aria-label="breadcrumb">
              <Typography variant="body2" color="text.secondary">
                Workspace
              </Typography>
              <Typography variant="body2" fontWeight={800}>
                {active.label}
              </Typography>
            </Breadcrumbs>
          </Box>

          <Button
            variant="outlined"
            startIcon={<SearchIcon />}
            sx={{
              display: { xs: "none", md: "inline-flex" },
              minWidth: 260,
              justifyContent: "flex-start",
              color: "text.secondary",
            }}
          >
            Search leads, calls, agents
          </Button>

          <Tooltip title="Notifications">
            <IconButton
              onClick={openNotifications}
              sx={{ border: `1px solid ${palette.border}` }}
            >
              <Badge color="error" variant="dot">
                <NotificationsIcon />
              </Badge>
            </IconButton>
          </Tooltip>

          <Button
            onClick={openProfile}
            variant="text"
            sx={{ gap: 1, color: palette.text }}
          >
            <Avatar
              sx={{
                width: 34,
                height: 34,
                bgcolor: alpha(palette.primary, 0.12),
                color: palette.primary,
                fontWeight: 800,
              }}
            >
              {user?.username?.slice(0, 1).toUpperCase() || "A"}
            </Avatar>
            <Box
              sx={{ display: { xs: "none", md: "block" }, textAlign: "left" }}
            >
              <Typography variant="body2" fontWeight={800}>
                {user?.username || "Agent"}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {user?.role || "AGENT"}
              </Typography>
            </Box>
          </Button>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="permanent"
        sx={{
          width,
          flexShrink: 0,
          transition: "width 180ms ease",
          "& .MuiDrawer-paper": {
            width,
            pt: 10,
            px: 1.5,
            borderRight: `1px solid ${palette.border}`,
            bgcolor: "rgba(255,255,255,0.76)",
            backdropFilter: "blur(16px)",
            transition: "width 180ms ease",
            overflowX: "hidden",
          },
        }}
      >
        <List sx={{ display: "grid", gap: 0.5 }}>
          {nav
            .filter((item) => !item.adminOnly || user?.role === "ADMIN")
            .map((item) => {
              const selected = pathname === item.to;
              return (
                <Tooltip
                  key={item.to}
                  title={collapsed ? item.label : ""}
                  placement="right"
                >
                  <ListItemButton
                    component={Link}
                    to={item.to}
                    selected={selected}
                    sx={{
                      minHeight: 48,
                      borderRadius: 3,
                      color: selected ? palette.primary : palette.muted,
                      "&.Mui-selected": {
                        bgcolor: alpha(palette.primary, 0.1),
                        color: palette.primary,
                        "&:hover": { bgcolor: alpha(palette.primary, 0.14) },
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{ minWidth: collapsed ? 0 : 42, color: "inherit" }}
                    >
                      {item.icon}
                    </ListItemIcon>
                    {!collapsed && (
                      <ListItemText
                        primary={item.label}
                        primaryTypographyProps={{
                          fontWeight: 800,
                          fontSize: 14,
                        }}
                      />
                    )}
                  </ListItemButton>
                </Tooltip>
              );
            })}
        </List>
      </Drawer>

      <Box
        component={motion.main}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        sx={{
          flexGrow: 1,
          height: "100vh",
          overflowY: "auto",
          p: { xs: 2, md: 3 },
          minWidth: 0,
        }}
      >
        <Toolbar sx={{ minHeight: 72 }} />
        <Outlet />
      </Box>

      <Menu
        anchorEl={notificationAnchor}
        open={Boolean(notificationAnchor)}
        onClose={() => setNotificationAnchor(null)}
      >
        {[
          "Predictive campaign is above target",
          "3 callbacks due in the next hour",
          "Queue support has 2 waiting calls",
        ].map((item) => (
          <MenuItem key={item} sx={{ minWidth: 320 }}>
            <Stack>
              <Typography variant="body2" fontWeight={800}>
                {item}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Just now
              </Typography>
            </Stack>
          </MenuItem>
        ))}
      </Menu>

      <Menu
        anchorEl={profileAnchor}
        open={Boolean(profileAnchor)}
        onClose={() => setProfileAnchor(null)}
      >
        <MenuItem disabled>{user?.email || user?.username}</MenuItem>
        <Divider />
        <MenuItem onClick={logout}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          Logout
        </MenuItem>
      </Menu>
    </Box>
  );
}
