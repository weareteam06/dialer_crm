import {
  Avatar,
  Box,
  Button,
  Grid,
  Stack,
  Typography,
  alpha,
} from "@mui/material";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import CampaignIcon from "@mui/icons-material/Campaign";
import CallIcon from "@mui/icons-material/Call";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import AddIcon from "@mui/icons-material/Add";
import { useEffect, useState } from "react";
import { dashboardApi } from "../api/endpoints";
import {
  BarChart,
  MetricCard,
  ProgressStat,
  SectionHeader,
  StatusBadge,
  Surface,
} from "../components/DesignSystem";
import PageHeader from "../components/PageHeader";
import { palette } from "../theme";
import type { Dashboard } from "../types/domain";

const hours = ["8a", "9a", "10a", "11a", "12p", "1p", "2p", "3p", "4p", "5p"];
const activity = [
  ["Priya marked Acme Finserv as interested", "2 min ago", "INTERESTED"],
  ["Follow-up scheduled for Neha Kapoor", "12 min ago", "CALLBACK"],
  ["Campaign North Zone reached 74% daily goal", "24 min ago", "RUNNING"],
  ["Rohan closed a renewal opportunity", "31 min ago", "CLOSED"],
];
const followups = [
  "Amit Shah - 3:30 PM",
  "Kiran Rao - 4:15 PM",
  "Legacy Motors - Tomorrow",
];
const agents: Array<[string, number, string]> = [
  ["Priya S", 96, "+18%"],
  ["Rohan M", 89, "+11%"],
  ["Elena D", 83, "+7%"],
];

export default function DashboardPage() {
  const [data, setData] = useState<Dashboard>({
    totalLeads: 0,
    assignedLeads: 0,
    todaysCalls: 0,
    todaysFollowups: 0,
  });

  useEffect(() => {
    dashboardApi
      .agent()
      .then((res) => setData(res.data))
      .catch(() => undefined);
  }, []);

  const conversion = data.totalLeads
    ? Math.round((data.assignedLeads / data.totalLeads) * 100)
    : 24;

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Live sales motion, call activity, and agent outcomes in one high-density workspace."
        actions={
          <Button variant="contained" startIcon={<AddIcon />}>
            Create Lead
          </Button>
        }
      />

      <Grid container spacing={2.5}>
        <Grid item xs={12} sm={6} xl={3}>
          <MetricCard
            label="Total Leads"
            value={data.totalLeads}
            icon={<PeopleAltIcon />}
            trend="+12.4%"
            series={[18, 24, 22, 30, 36, 34, 42]}
          />
        </Grid>
        <Grid item xs={12} sm={6} xl={3}>
          <MetricCard
            label="Active Campaigns"
            value={Math.max(3, Math.ceil(data.assignedLeads / 25))}
            icon={<CampaignIcon />}
            trend="+6.1%"
            series={[8, 11, 14, 12, 18, 20, 24]}
            accent={palette.secondary}
          />
        </Grid>
        <Grid item xs={12} sm={6} xl={3}>
          <MetricCard
            label="Calls Today"
            value={data.todaysCalls}
            icon={<CallIcon />}
            trend="+21.8%"
            series={[22, 26, 32, 48, 46, 58, 64]}
            accent={palette.success}
          />
        </Grid>
        <Grid item xs={12} sm={6} xl={3}>
          <MetricCard
            label="Conversion Rate"
            value={`${conversion}%`}
            icon={<TrendingUpIcon />}
            trend="-2.3%"
            series={[26, 32, 31, 28, 30, 27, 25]}
            accent={palette.warning}
          />
        </Grid>

        <Grid item xs={12} lg={5}>
          <Surface sx={{ p: 2.5, height: "100%" }}>
            <SectionHeader
              title="Calls by Hour"
              caption="Connected and attempted calls across the current shift."
            />
            <BarChart
              labels={hours}
              values={[18, 28, 44, 52, 39, 47, 63, 58, 49, 35]}
            />
          </Surface>
        </Grid>
        <Grid item xs={12} lg={3.5}>
          <Surface sx={{ p: 2.5, height: "100%" }}>
            <SectionHeader
              title="Campaign Performance"
              caption="Goal attainment by active campaign."
            />
            <Stack spacing={2.2}>
              <ProgressStat
                label="Auto Loan Renewal"
                value={82}
                meta="1,428 calls"
                color={palette.primary}
              />
              <ProgressStat
                label="Insurance Cross-sell"
                value={67}
                meta="948 calls"
                color={palette.secondary}
              />
              <ProgressStat
                label="Dormant Accounts"
                value={54}
                meta="711 calls"
                color={palette.warning}
              />
              <ProgressStat
                label="Premium Upgrade"
                value={38}
                meta="325 calls"
                color={palette.success}
              />
            </Stack>
          </Surface>
        </Grid>
        <Grid item xs={12} lg={3.5}>
          <Surface sx={{ p: 2.5, height: "100%" }}>
            <SectionHeader
              title="Agent Productivity"
              caption="Talk quality and conversion index."
            />
            <Stack spacing={2}>
              {agents.map(([name, score, trend]) => (
                <Stack
                  key={name}
                  direction="row"
                  alignItems="center"
                  spacing={1.5}
                >
                  <Avatar
                    sx={{
                      bgcolor: alpha(palette.primary, 0.1),
                      color: palette.primary,
                      fontWeight: 800,
                    }}
                  >
                    {String(name).slice(0, 1)}
                  </Avatar>
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="body2" fontWeight={800}>
                      {name}
                    </Typography>
                    <ProgressStat
                      label=""
                      value={Number(score)}
                      meta={`${score}% score`}
                      color={palette.success}
                    />
                  </Box>
                  <Typography
                    variant="caption"
                    color="success.main"
                    fontWeight={800}
                  >
                    {trend}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </Surface>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Surface sx={{ p: 2.5, height: "100%" }}>
            <SectionHeader title="Recent Activities" />
            <Stack spacing={1.6}>
              {activity.map(([label, time, status]) => (
                <Stack
                  key={label}
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  spacing={1}
                >
                  <Box>
                    <Typography variant="body2" fontWeight={700}>
                      {label}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {time}
                    </Typography>
                  </Box>
                  <StatusBadge value={status} />
                </Stack>
              ))}
            </Stack>
          </Surface>
        </Grid>
        <Grid item xs={12} lg={4}>
          <Surface sx={{ p: 2.5, height: "100%" }}>
            <SectionHeader
              title="Upcoming Follow Ups"
              caption={`${data.todaysFollowups} scheduled today`}
            />
            <Stack spacing={1}>
              {followups.map((item) => (
                <Box
                  key={item}
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    bgcolor: "#F8FAFC",
                    border: `1px solid ${palette.border}`,
                  }}
                >
                  <Typography variant="body2" fontWeight={800}>
                    {item}
                  </Typography>
                </Box>
              ))}
            </Stack>
          </Surface>
        </Grid>
        <Grid item xs={12} lg={4}>
          <Surface sx={{ p: 2.5, height: "100%" }}>
            <SectionHeader
              title="Top Performing Agents"
              caption="Based on calls, revenue, and CSAT."
            />
            <Stack spacing={1.4}>
              {agents.map(([name, score], index) => (
                <Stack
                  key={name}
                  direction="row"
                  alignItems="center"
                  spacing={1.5}
                >
                  <Typography variant="h6" color="text.secondary">
                    #{index + 1}
                  </Typography>
                  <Avatar>{String(name).slice(0, 1)}</Avatar>
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="body2" fontWeight={800}>
                      {name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {score}% productivity index
                    </Typography>
                  </Box>
                </Stack>
              ))}
            </Stack>
          </Surface>
        </Grid>
      </Grid>
    </>
  );
}
