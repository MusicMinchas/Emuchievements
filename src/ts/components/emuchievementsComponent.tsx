import { VFC } from "react";
import
{
	ButtonItem,
	Navigation,
	PanelSection,
	PanelSectionRow,
	ProgressBar
} from "@decky/ui";
import { useEmuchievementsState } from "../hooks/achievementsContext";
import { FaCog, FaGamepad, FaSync, FaTrash } from "react-icons/fa";
import { useTranslations } from "../useTranslations";
import React from "react";
import { StyledButtonItem } from "./styleWrapper";

export const SettingsButton: VFC = () =>
{
	const t = useTranslations();

	return (
		<StyledButtonItem onClick={() =>
		{
			Navigation.CloseSideMenus();
			Navigation.Navigate("/emuchievements/settings");
		}}
		>
			<FaCog />
			{t("settings")}
		</StyledButtonItem>
	);
};

export const RefreshButton: VFC = () =>
{
	const t = useTranslations();
	const { refresh } = useEmuchievementsState();

	return (
		<StyledButtonItem onClick={() =>
		{
			void refresh();
		}}
		>
			<FaSync />
			{t("refresh")}
		</StyledButtonItem>
	);
};

export const CacheButton: VFC = () =>
{
	const t = useTranslations();
	const { managers: { achievementManager } } = useEmuchievementsState();

	return (
		<StyledButtonItem onClick={() =>
		{
			achievementManager.clearCache();
			void achievementManager.saveCache();
		}}
		>
			<FaTrash />
			{t("clear")}
		</StyledButtonItem>
	);
};

export const GamesButton: VFC = () =>
{
	const t = useTranslations();

	return (
		<ButtonItem
			layout="below"
			onClick={() =>
			{
				Navigation.CloseSideMenus();
				Navigation.Navigate("/emuchievements/achievements");
			}}
		>
			<span
				style={{
					display: "inline-flex",
					alignItems: "center",
					justifyContent: "center",
					gap: "8px",
					width: "100%",
				}}
			>
				<FaGamepad />
				<span>{t("games")}</span>
			</span>
		</ButtonItem>
	);
};

export const LoadingProgressBar: VFC = () =>
{
	const t = useTranslations();
	const { loadingData } = useEmuchievementsState();
	const safeProgress = Number.isFinite(loadingData.percentage)
		? Math.min(100, Math.max(0, loadingData.percentage))
		: 0;
	const showCounter = !loadingData.fetching && loadingData.total > 0;

	return (
		<div
			style={{
				width: "100%",
				minWidth: 0,
				boxSizing: "border-box",
				display: "flex",
				flexDirection: "column",
				gap: "6px",
				padding: "4px 0",
			}}
		>
			<div
				style={{
					display: "flex",
					justifyContent: "space-between",
					alignItems: "baseline",
					gap: "8px",
					width: "100%",
					minWidth: 0,
				}}
			>
				<span style={{ fontSize: "14px", fontWeight: 600 }}>
					{t("loading")}
				</span>
				{showCounter && (
					<span
						style={{
							fontSize: "12px",
							color: "#b8bcbf",
							flexShrink: 0,
							fontVariantNumeric: "tabular-nums",
						}}
					>
						{`${loadingData.processed}/${loadingData.total}`}
					</span>
				)}
			</div>

			<ProgressBar
				nProgress={safeProgress}
				indeterminate={loadingData.fetching}
			/>

			{loadingData.game && (
				<div
					style={{
						width: "100%",
						minWidth: 0,
						fontSize: "13px",
						lineHeight: "1.35",
						whiteSpace: "normal",
						overflowWrap: "anywhere",
						wordBreak: "break-word",
					}}
				>
					{loadingData.game}
				</div>
			)}

			{(loadingData.errored || loadingData.description) && (
				<div
					className="ProgressBarDescription_debug"
					style={{
						width: "100%",
						minWidth: 0,
						fontSize: "12px",
						lineHeight: "1.35",
						color: loadingData.errored ? "#ff6b6b" : "#b8bcbf",
						whiteSpace: "normal",
						overflowWrap: "anywhere",
						wordBreak: "break-word",
					}}
				>
					{loadingData.errored ? <>{t("error")}<br /></> : undefined}
					{loadingData.description}
				</div>
			)}
		</div>
	);
};

export const EmuchievementsComponent: VFC = () =>
{
	const { loadingData } = useEmuchievementsState();

	return (
		loadingData.globalLoading ?
			<PanelSection>
				<PanelSectionRow>
					<SettingsButton />
				</PanelSectionRow>
				<PanelSectionRow>
					<LoadingProgressBar />
				</PanelSectionRow>
			</PanelSection> : (loadingData.errored ?
				<PanelSection>
					<PanelSectionRow>
						<SettingsButton />
					</PanelSectionRow>
					<PanelSectionRow>
						<RefreshButton />
					</PanelSectionRow>
					<PanelSectionRow>
						<CacheButton />
					</PanelSectionRow>
					<PanelSectionRow>
						<GamesButton />
					</PanelSectionRow>
					<PanelSectionRow>
						<LoadingProgressBar />
					</PanelSectionRow>
				</PanelSection> :
				<PanelSection>
					<PanelSectionRow>
						<SettingsButton />
					</PanelSectionRow>
					<PanelSectionRow>
						<RefreshButton />
					</PanelSectionRow>
					<PanelSectionRow>
						<CacheButton />
					</PanelSectionRow>
					<PanelSectionRow>
						<GamesButton />
					</PanelSectionRow>
				</PanelSection>)
	);
};
