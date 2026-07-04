package com.chatbot.backend.model;

public class ModelDetail {
    private String id;
    private String name;
    private String provider;
    private int latencyMs;
    private double costPer1kTokens;
    private String iconName;

    public ModelDetail() {
    }

    public ModelDetail(String id, String name, String provider, int latencyMs, double costPer1kTokens, String iconName) {
        this.id = id;
        this.name = name;
        this.provider = provider;
        this.latencyMs = latencyMs;
        this.costPer1kTokens = costPer1kTokens;
        this.iconName = iconName;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getProvider() {
        return provider;
    }

    public void setProvider(String provider) {
        this.provider = provider;
    }

    public int getLatencyMs() {
        return latencyMs;
    }

    public void setLatencyMs(int latencyMs) {
        this.latencyMs = latencyMs;
    }

    public double getCostPer1kTokens() {
        return costPer1kTokens;
    }

    public void setCostPer1kTokens(double costPer1kTokens) {
        this.costPer1kTokens = costPer1kTokens;
    }

    public String getIconName() {
        return iconName;
    }

    public void setIconName(String iconName) {
        this.iconName = iconName;
    }
}
