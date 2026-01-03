
// このオブジェクトはPreAttackから使用される
var CoreAttack = defineObject(BaseObject,
{
	_attackParam: null,
	_battleType: 0,
	_isUnitLostEventShown: false,
	_attackFlow: null,
	_battleObject: null,
	_isBattleCut: false,
	
	enterCoreAttackCycle: function(attackParam) {
		this._prepareMemberData(attackParam);
		return this._completeMemberData(attackParam);
	},
	
	moveCoreAttackCycle: function() {
		if (this._battleObject.isBattleSkipAllowed() && InputControl.isStartAction()) {
			this._doSkipAction();
			return MoveResult.END;
		}
		else {
			return this._battleObject.moveBattleCycle();
		}
	},
	
	drawCoreAttackCycle: function() {
		this._battleObject.drawBattleCycle();
	},
	
	backCoreAttackCycle: function() {
		if (root.getEventCommandType() !== EventCommandType.FORCEBATTLE) {
			this._battleObject.backBattleCycle();
		}
	},
	
	isRealBattle: function() {
		return this._battleType === BattleType.REAL;
	},
	
	getAttackFlow: function() {
		return this._attackFlow;
	},
	
	getBattleObject: function() {
		return this._battleObject;
	},
	
	isUnitLostEventShown: function() {
		return this._isUnitLostEventShown;
	},
	
	recordUnitLostEvent: function(isShown) {
		this._isUnitLostEventShown = isShown;
	},
	
	isBattleCut: function() {
		return this._isBattleCut;
	},
	
	_prepareMemberData: function(attackParam) {
		this._attackParam = attackParam;
		this._battleType = 0;
		this._isUnitLostEventShown = false;
		this._attackFlow = createObject(AttackFlow);
		this._battleObject = null;
	},
	
	_completeMemberData: function(attackParam) {
		var result = EnterResult.CONTINUE;
		
		this._checkAttack(attackParam);
		
		if (CurrentMap.isCompleteSkipMode()) {
			// 戦闘をスキップする場合は、この時点で戦闘を終わらす
			this._finalizeAttack();
			result = EnterResult.NOTENTER;
		}
		else {
			this._playAttackStartSound();
			this._battleObject.openBattleCycle(this);
		}
		
		return result;
	},
	
	_checkAttack: function() {
		if (this._attackParam.attackStartType === AttackStartType.NORMAL) {
			this._startNormalAttack();
		}
		else if (this._attackParam.attackStartType === AttackStartType.FORCE) {
			this._startForceAttack();
		}
	},
	
	_startNormalAttack: function() {
		var infoBuilder = createObject(NormalAttackInfoBuilder);
		var orderBuilder = createObject(NormalAttackOrderBuilder);
		var attackInfo = infoBuilder.createAttackInfo(this._attackParam);
		var attackOrder = orderBuilder.createAttackOrder(attackInfo);
		
		return this._startCommonAttack(attackInfo, attackOrder);
	},
	
	_startForceAttack: function() {
		var infoBuilder = createObject(ForceAttackInfoBuilder);
		var orderBuilder = createObject(ForceAttackOrderBuilder);
		var attackInfo = infoBuilder.createAttackInfo(this._attackParam);
		var attackOrder = orderBuilder.createAttackOrder(attackInfo);
		
		return this._startCommonAttack(attackInfo, attackOrder);
	},
	
	_startCommonAttack: function(attackInfo, attackOrder) {
		this._setBattleTypeAndObject(attackInfo, attackOrder);
		this._attackFlow.setAttackInfoAndOrder(attackInfo, attackOrder, this);
	},
	
	_finalizeAttack: function() {
		this._attackFlow.finalizeAttack();
	},
	
	_doSkipAction: function() {
		this._isBattleCut = true;
		this._attackFlow.finalizeAttack();
		this._battleObject.endBattle();
		this._isBattleCut = false;
	},
	
	_setBattleTypeAndObject: function(attackInfo, attackOrder) {
		var animeSrc, animeDest;
		var battleType = attackInfo.battleType;
		var unitSrc = this._attackParam.unit;
		var unitDest = this._attackParam.targetUnit;
		
		if (battleType === BattleType.FORCEREAL) {
			this._battleType = BattleType.REAL;
		}
		else if (battleType === BattleType.FORCEEASY) {
			this._battleType = BattleType.EASY;
		}
		else {
			// 強制戦闘でない同盟軍の戦闘は、isAllyBattleFixedがtrueを返す場合に簡易戦闘となる
			if ((unitSrc.getUnitType() === UnitType.ALLY || unitDest.getUnitType() === UnitType.ALLY) && root.getUserExtension().isAllyBattleFixed()) {
				this._battleType = BattleType.EASY;
			}
			else {
				this._battleType = battleType;
			}
		}
		
		if (!root.getUserExtension().isMotionGraphicsEnabled()) {
			// リアル戦闘オフの場合は無条件に簡易戦闘
			this._battleType = BattleType.EASY;
		}
		else {
			animeSrc = Miscellaneous.findBattleAnime(unitSrc.getClass(), ItemControl.getEquippedWeapon(unitSrc));
			animeDest = Miscellaneous.findBattleAnime(unitDest.getClass(), ItemControl.getEquippedWeapon(unitDest));
			if (animeSrc === null || animeDest === null) {
				// ユニットにアニメが設定されていない場合は簡易戦闘
				this._battleType = BattleType.EASY;
			}
		}
		
		if (this._battleType === BattleType.REAL) {
			this._battleObject = createObject(RealBattle);
		}
		else {
			this._battleObject = createObject(EasyBattle);
		}
	},
	
	_playAttackStartSound: function() {
		if (this.isRealBattle()) {
			// リアル戦闘では攻撃の開始音を再生
			MediaControl.soundDirect('attackstart');
		}
	}
}
);

var BaseAttackInfoBuilder = defineObject(BaseObject,
{
	createAttackInfo: function(attackParam) {
		var picBackground;
		var unitSrc = attackParam.unit;
		var unitDest = attackParam.targetUnit;
		var attackInfo = StructureBuilder.buildAttackInfo();
		var mapInfo = root.getCurrentSession().getCurrentMapInfo();
		var terrain = root.getCurrentSession().getTerrainFromPos(unitDest.getMapX(), unitDest.getMapY(), false);
		var terrainLayer = root.getCurrentSession().getTerrainFromPos(unitDest.getMapX(), unitDest.getMapY(), true);
		var direction = PosChecker.getSideDirection(unitSrc.getMapX(), unitSrc.getMapY(), unitDest.getMapX(), unitDest.getMapY());
		
		// 背景画像を取得する。
		// レイヤーが背景を持たない場合は下地から取得する。
		picBackground = terrainLayer.getBattleBackgroundImage(mapInfo.getMapColorIndex());
		if (picBackground === null) {
			picBackground = terrain.getBattleBackgroundImage(mapInfo.getMapColorIndex());
		}
		
		attackInfo.unitSrc = unitSrc;
		attackInfo.unitDest = unitDest;
		attackInfo.terrainLayer = terrainLayer;
		attackInfo.terrain = terrain;
		attackInfo.picBackground = picBackground;
		attackInfo.isDirectAttack = direction !== DirectionType.NULL;
		attackInfo.isCounterattack = AttackChecker.isCounterattack(unitSrc, unitDest);
		
		return attackInfo;
	}
}
);

var NormalAttackInfoBuilder = defineObject(BaseAttackInfoBuilder,
{
	createAttackInfo: function(attackParam) {
		var attackInfo = BaseAttackInfoBuilder.createAttackInfo.call(this, attackParam);
		
		attackInfo.battleType = EnvironmentControl.getBattleType();
		
		attackInfo.isPosBaseAttack = true;
		
		return attackInfo;
	}
}
);

var ForceAttackInfoBuilder = defineObject(BaseAttackInfoBuilder,
{
	createAttackInfo: function(attackParam) {
		var forceBattleObject = attackParam.forceBattleObject;
		var attackInfo = BaseAttackInfoBuilder.createAttackInfo.call(this, attackParam);
		
		attackInfo.battleType = this._getBattleType(forceBattleObject);
		
		attackInfo.forceBattleObject = forceBattleObject;
		
		// 強制戦闘を示す値を設定
		attackInfo.attackStartType = AttackStartType.FORCE;
		
		// 経験値を考慮するかどうかを設定
		attackInfo.isExperienceEnabled = forceBattleObject.isExperienceEnabled();
		
		return attackInfo;
	},
	
	_getBattleType: function(forceBattleObject) {
		var n, battleType;
		
		n = forceBattleObject.getBattleType();
		if (n === 0) {
			battleType = BattleType.FORCEREAL;
		}
		else if (n === 1) {
			battleType = BattleType.FORCEEASY;
		}
		else {
			battleType = EnvironmentControl.getBattleType();
		}
		
		return battleType;
	}
}
);
