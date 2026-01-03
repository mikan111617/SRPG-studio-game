
var EnemyTurnMode = {
	TOP: 1,
	PREACTION: 2,
	AUTOACTION: 3,
	AUTOEVENTCHACK: 4,
	END: 5,
	IDLE: 6
};

// EnemyTurnは、敵の一体ずつを自動で動作させる。
// 次にどのユニットが動作すべきかはgetOrderUnitで取得し、
// これは_orderUnitとして保持される。
// _orderUnitは、ゲームエディタで設定された行動パターンにしたがって行動する。
// たとえば、攻撃系のパターンの場合、特定の位置へ移動→その後攻撃という流れになるが、
// こうした移動や攻撃という単位はAutoActionとして扱われる。
// _autoActionArrayはAutoActionの配列であり、_autoActionIndexはその配列を走査する。
// たとえば、配列の中身が[MoveAutoAction, WeaponAutoAction]である場合、
// _autoActionIndexが0であると仮定すると、
// _autoActionArray[_autoActionIndex]はMoveAutoActionを返す。
// 実際に行動を終えた場合、_autoActionIndex++を実行するが、
// この次にはWeaponAutoActionが実行されることになり、
// 移動→攻撃の流れが実現されている。

var EnemyTurn = defineObject(BaseTurn,
{
	_orderIndex: 0,
	_orderUnit: null,
	_autoActionIndex: 0,
	_autoActionArray: null,
	_straightFlow: null,
	_idleCounter: null,
	_eventChecker: null,
	
	openTurnCycle: function() {
		this._prepareTurnMemberData();
		this._completeTurnMemberData();
	},
	
	moveTurnCycle: function() {
		var mode = this.getCycleMode();
		var result = MoveResult.CONTINUE;
		
		// スキップの確認は、_isSkipAllowedがtrueを返した場合にしている。
		// これにより、戦闘時でのスキップがターンへのスキップまで影響しないようになる。
		if (this._isSkipAllowed() && InputControl.isStartAction()) {
			CurrentMap.setTurnSkipMode(true);
		}
		
		if (mode === EnemyTurnMode.TOP) {
			result = this._moveTop();
		}
		else if (mode === EnemyTurnMode.AUTOACTION) {
			result = this._moveAutoAction();
		}
		else if (mode === EnemyTurnMode.PREACTION) {
			result = this._movePreAction();
		}
		else if (mode === EnemyTurnMode.AUTOEVENTCHECK) {
			result = this._moveAutoEventCheck();
		}
		else if (mode === EnemyTurnMode.END) {
			result = this._moveEndEnemyTurn();
		}
		else if (mode === EnemyTurnMode.IDLE) {
			result = this._moveIdle();
		}
		
		return result;
	},
	
	drawTurnCycle: function() {
		var mode = this.getCycleMode();
		
		MapLayer.drawUnitLayer();
		
		if (mode === EnemyTurnMode.PREACTION) {
			this._drawPreAction();
		}
		else if (mode === EnemyTurnMode.AUTOACTION) {
			this._drawAutoAction();
		}
		else if (mode === EnemyTurnMode.AUTOEVENTCHACK) {
			this._drawAutoEventCheck();
		}
	},
	
	getOrderUnit: function() {
		return this._orderUnit;
	},
	
	_prepareTurnMemberData: function() {
		this._orderIndex = 0;
		this._orderUnit = null;
		this._autoActionIndex = 0;
		this._autoActionArray = [];
		this._straightFlow = createObject(StraightFlow);
		this._idleCounter = createObject(IdleCounter);
		this._eventChecker = createObject(EventChecker);
	},
	
	_completeTurnMemberData: function() {
		this._straightFlow.setStraightFlowData(this);
		this._pushFlowEntries(this._straightFlow);
		
		this._resetOrderMark();
		this.changeCycleMode(EnemyTurnMode.TOP); 
	},
	
	_checkNextOrderUnit: function() {
		var i, unit;
		var list = this._getActorList();
		var count = list.getCount();
		
		for (i = 0; i < count; i++) {
			unit = list.getData(i);
			if (!this._isOrderAllowed(unit)) {
				continue;
			}
			
			if (unit.getOrderMark() === OrderMarkType.FREE) {
				unit.setOrderMark(OrderMarkType.EXECUTED);
				return unit;
			}
		}
		
		return null;
	},
	
	_isOrderAllowed: function(unit) {
		if (unit.isActionStop() || unit.isWait() || unit.isInvisible() || StateControl.isBadStateOption(unit, BadStateOption.NOACTION)) {
			return false;
		}
		
		return true;
	},
	
	_resetOrderMark: function() {
		var i, unit;
		var list = this._getActorList();
		var count = list.getCount();
		
		// 誰も動作していない状態にする
		for (i = 0; i < count; i++) {
			unit = list.getData(i);
			unit.setOrderMark(OrderMarkType.FREE);
		}
	},
	
	_moveTop: function() {
		var result;
		
		for (;;) {
			// イベントが発生しているため、モード変更
			if (this._eventChecker.enterEventChecker(root.getCurrentSession().getAutoEventList(), EventType.AUTO) === EnterResult.OK) {
				this.changeCycleMode(EnemyTurnMode.AUTOEVENTCHECK);
				return MoveResult.CONTINUE;
			}
			
			if (GameOverChecker.isGameOver()) {
				GameOverChecker.startGameOver();
			}
			
			// イベントの実行で、シーン自体が変更された場合は続行しない。
			// たとえば、ゲームオーバーになった場合など。
			if (root.getCurrentScene() !== SceneType.FREE) {
				return MoveResult.CONTINUE;
			}
			
			// 動作するべきユニットを取得
			this._orderUnit = this._checkNextOrderUnit();
			if (this._orderUnit === null) {
				// 敵がこれ以上存在しないため、ターンの終了を促す	
				this.changeCycleMode(EnemyTurnMode.END);
				break;
			}
			else {
				// イベントで\actの制御文字を参照できるようにする
				root.getCurrentSession().setActiveEventUnit(this._orderUnit);
				
				this._straightFlow.resetStraightFlow();
				
				// PreActionのフローを実行する。
				// PreActionは、ユニットが移動や攻撃などを行う前の段階の行動であり、
				// ActivePatternFlowEntryなどがある。
				result = this._straightFlow.enterStraightFlow();
				if (result === EnterResult.NOTENTER) {
					if (this._startAutoAction()) {
						// グラフィカルに行動を開始するのでモード変更
						this.changeCycleMode(EnemyTurnMode.AUTOACTION);
						break;
					}
				}
				else {
					// PreActionが存在するためモード変更
					this.changeCycleMode(EnemyTurnMode.PREACTION);
					break;
				}
			}
		}
		
		return MoveResult.CONTINUE;
	},
	
	_moveAutoAction: function() {
		// this._autoActionIndexで識別されている行動を終えたかどうか
		if (this._autoActionArray[this._autoActionIndex].moveAutoAction() !== MoveResult.CONTINUE) {
			if (!this._countAutoActionIndex()) {
				this._changeIdleMode(EnemyTurnMode.TOP, this._getIdleValue());
			}
		}
		
		return MoveResult.CONTINUE;
	},
	
	_movePreAction: function() {
		if (this._straightFlow.moveStraightFlow() !== MoveResult.CONTINUE) {
			if (this._startAutoAction()) {
				// グラフィカルに行動を開始するのでモード変更
				this.changeCycleMode(EnemyTurnMode.AUTOACTION);
			}
			else {
				this.changeCycleMode(EnemyTurnMode.TOP);
			}
		}
		
		return MoveResult.CONTINUE;
	},
	
	_moveAutoEventCheck: function() {
		if (this._eventChecker.moveEventChecker() !== MoveResult.CONTINUE) {
			this.changeCycleMode(EnemyTurnMode.TOP);
		}
		
		return MoveResult.CONTINUE;
	},
	
	_moveEndEnemyTurn: function() {
		TurnControl.turnEnd();
		return MoveResult.CONTINUE;
	},
	
	_moveIdle: function() {
		var nextmode;
		
		if (this._idleCounter.moveIdleCounter() !== MoveResult.CONTINUE) {
			nextmode = this._idleCounter.getNextMode();
			this.changeCycleMode(nextmode);
		}
		
		return MoveResult.CONTINUE;
	},
	
	_drawPreAction: function() {
		this._straightFlow.drawStraightFlow();
	},
	
	_drawAutoAction: function() {
		this._autoActionArray[this._autoActionIndex].drawAutoAction();
	},
	
	_drawAutoEventCheck: function() {
		this._eventChecker.drawEventChecker();
	},
	
	_isActionAllowed: function() {
		// page1などのパターンで、許可されているページが1つもない場合はnullが返る
		return this._orderUnit.getAIPattern() !== null;
	},
	
	_startAutoAction: function() {
		var result;
		
		if (!this._isActionAllowed()) {
			return false;
		}
		
		// AutoActionを作成できない場合は、次のユニットを調べる
		if (!this._createAutoAction()) {
			return false;
		}
		
		while (this._autoActionIndex < this._autoActionArray.length) {
			result = this._autoActionArray[this._autoActionIndex].enterAutoAction();
			if (result === EnterResult.OK) {
				return true;
			}
			
			this._autoActionIndex++;
		}
		
		this._autoActionIndex = 0;
		
		// falseを返すということは、直ちに次のユニットを調べることを意味する
		return false;
	},
	
	_countAutoActionIndex: function() {
		var result;
		
		// 次の行動を行うため、インデックスを増加する
		this._autoActionIndex++;
		
		while (this._autoActionIndex < this._autoActionArray.length) {
			result = this._autoActionArray[this._autoActionIndex].enterAutoAction();
			if (result === EnterResult.OK) {
				return true;
			}
			
			this._autoActionIndex++;
		}
		
		this._autoActionIndex = 0;
		
		return false;
	},
	
	_createAutoAction: function() {
		var keyword;
		var patternType = this._orderUnit.getAIPattern().getPatternType();
		
		this._autoActionArray = [];
		
		if (patternType === PatternType.APPROACH) {
			AutoActionBuilder.buildApproachAction(this._orderUnit, this._autoActionArray);
		}
		else if (patternType === PatternType.WAIT) {
			AutoActionBuilder.buildWaitAction(this._orderUnit, this._autoActionArray);
		}
		else if (patternType === PatternType.MOVE) {
			AutoActionBuilder.buildMoveAction(this._orderUnit, this._autoActionArray);
		}
		else if (patternType === PatternType.CUSTOM) {
			keyword = this._orderUnit.getAIPattern().getCustomKeyword();
			AutoActionBuilder.buildCustomAction(this._orderUnit, this._autoActionArray, keyword);
		}
		
		return true;
	},
	
	_getActorList: function() {
		return TurnControl.getActorList();
	},
	
	_isSkipMode: function() {
		return CurrentMap.isTurnSkipMode();
	},
	
	_getIdleValue: function() {
		return 10;
	},
	
	_isSkipAllowed: function() {
		var mode = this.getCycleMode();
		
		if (mode === EnemyTurnMode.AUTOACTION) {
			return this._autoActionArray[this._autoActionIndex].isSkipAllowed();
		}
		
		return true;
	},
	
	_changeIdleMode: function(nextmode, value) {
		this._idleCounter.setIdleInfo(value, nextmode);
		this.changeCycleMode(EnemyTurnMode.IDLE);
	},
	
	_pushFlowEntries: function(straightFlow) {
		straightFlow.pushFlowEntry(ActivePatternFlowEntry);
	}
}
);

// 敵ユニットイベントの「アクティブターン」時の処理
var ActivePatternFlowEntry = defineObject(BaseFlowEntry,
{
	_capsuleEvent: null,
	
	enterFlowEntry: function(enemyTurn) {
		this._prepareMemberData(enemyTurn);
		return this._completeMemberData(enemyTurn);
	},
	
	moveFlowEntry: function() {
		var result = MoveResult.CONTINUE;
		
		if (this._capsuleEvent.moveCapsuleEvent() !== MoveResult.CONTINUE) {
			return MoveResult.END;
		}
		
		return result;
	},
	
	_prepareMemberData: function(enemyTurn) {
		this._capsuleEvent = createObject(CapsuleEvent);
	},
	
	_completeMemberData: function(enemyTurn) {
		var event = UnitEventChecker.getUnitEvent(enemyTurn.getOrderUnit(), UnitEventType.ACTIVETURN);
		
		return this._capsuleEvent.enterCapsuleEvent(event, true);
	}
}
);

// 自軍の中に「暴走」ステートのユニットが存在する場合に使用される
var PlayerBerserkTurn = defineObject(EnemyTurn,
{
	_moveEndEnemyTurn: function() {
		var i, unit;
		var list = PlayerList.getSortieList();
		var count = list.getCount();
		
		for (i = 0; i < count; i++) {
			unit = list.getData(i);
			if (StateControl.isBadStateOption(unit, BadStateOption.BERSERK)) {
				unit.setWait(false);
			}
		}
		
		return MoveResult.END;
	},
	
	_isOrderAllowed: function(unit) {
		if (!EnemyTurn._isOrderAllowed.call(this, unit)) {
			return false;
		}
		
		// 暴走状態でない場合は続行しない
		if (!StateControl.isBadStateOption(unit, BadStateOption.BERSERK)) {
			return false;
		}
		
		return true;
	}
}
);

//------------------------------------------------------

var AutoActionBuilder = {
	buildApproachAction: function(unit, autoActionArray) {
		var combination;
		
		// 現在位置から攻撃可能なユニットの中で、最も優れた組み合わせを取得する
		combination = CombinationManager.getApproachCombination(unit);
		if (combination === null) {
			// 現在位置から攻撃できるユニットは存在しないため、範囲を広げて相手を探すことになる。
			// ただし、その前に範囲内のみを攻撃するように設定されているかを調べる。
			if (unit.getAIPattern().getApproachPatternInfo().isRangeOnly()) {
				// 範囲内のみ攻撃を行うと設定されていたため、何もしない。
				// 既に、範囲内で攻撃できないことを確認しているため問題ない。
				return this._buildEmptyAction();
			}
			else {
				// 現在位置では攻撃可能な相手がいないため、どの敵を狙うべきかを取得する
				combination = CombinationManager.getEstimateCombination(unit);
				if (combination === null) {
					return this._buildEmptyAction();
				}
				else {
					// 移動先を設定する
					this._pushMove(unit, autoActionArray, combination);
					
					// 移動の後には待機を行うため、それを設定する
					this._pushWait(unit, autoActionArray, combination);
				}
			}
		}
		else {
			this._pushGeneral(unit, autoActionArray, combination);
		}
		
		return true;
	},
	
	buildWaitAction: function(unit, autoActionArray) {
		var combination;
		var isWaitOnly = unit.getAIPattern().getWaitPatternInfo().isWaitOnly();
		
		if (isWaitOnly) {
			return this._buildEmptyAction();
		}
		else {
			// 現在位置から攻撃可能なユニットの中で、最も優れた組み合わせを取得する
			combination = CombinationManager.getWaitCombination(unit);
			if (combination === null) {
				// 攻撃できないため、何もしない
				return this._buildEmptyAction();
			}
			else {
				this._pushGeneral(unit, autoActionArray, combination);
			}
		}
		
		return true;
	},
	
	buildMoveAction: function(unit, autoActionArray) {
		var x, y, targetUnit;
		var combination = null;
		var patternInfo = unit.getAIPattern().getMovePatternInfo();
		
		if (patternInfo.getMoveGoalType() === MoveGoalType.POS) {
			x = patternInfo.getMoveGoalX();
			y = patternInfo.getMoveGoalY();
		}
		else {
			targetUnit = patternInfo.getMoveGoalUnit();
			if (targetUnit === null) {
				return this._buildEmptyAction();
			}
			
			x = targetUnit.getMapX();
			y = targetUnit.getMapY();
		}
		
		// 既に目標地点に到達している場合
		if (unit.getMapX() === x && unit.getMapY() === y) {
			// 攻撃できる場合は攻撃
			if (patternInfo.getMoveAIType() === MoveAIType.APPROACH) {
				combination = CombinationManager.getWaitCombination(unit);
				if (combination !== null) {
					this._pushGeneral(unit, autoActionArray, combination);
					return true;
				}
			}
		}
		else {
			combination = CombinationManager.getMoveCombination(unit, x, y, patternInfo.getMoveAIType());
			if (combination === null) {
				return this._buildEmptyAction();
			}
			
			if (combination.item !== null) {
				this._pushGeneral(unit, autoActionArray, combination);
				return true;
			}
			else {
				this._pushMove(unit, autoActionArray, combination);
			}
		}
		
		if (combination !== null) {
			this._pushWait(unit, autoActionArray, combination);
		}
		
		return true;
	},
	
	buildCustomAction: function(unit, autoActionArray, keyword) {
		return false;
	},
	
	_buildEmptyAction: function() {
		// 待機したことにしたい場合は、以下のようにする
		// pushWait(unit, this._autoActionArray, null);
		return false;
	},
	
	_pushGeneral: function(unit, autoActionArray, combination) {
		// 移動先を設定する
		this._pushMove(unit, autoActionArray, combination);
		
		if (combination.skill !== null) {
			this._pushSkill(unit, autoActionArray, combination);
		}
		else if (combination.item !== null) {
			if (combination.item.isWeapon()) {
				this._pushAttack(unit, autoActionArray, combination);
			}
			else {
				this._pushItem(unit, autoActionArray, combination);
			}
		}
		else {
			this._pushCustom(unit, autoActionArray, combination);
		}
		
		this._pushWait(unit, autoActionArray, combination);
	},
	
	_pushMove: function(unit, autoActionArray, combination) {
		var autoAction;
		
		this._pushScroll(unit, autoActionArray, combination);
		
		if (combination.cource.length === 0) {
			return;
		}
		
		autoAction = createObject(MoveAutoAction);
		autoAction.setAutoActionInfo(unit, combination);
		autoActionArray.push(autoAction);
	},
	
	_pushAttack: function(unit, autoActionArray, combination) {
		var autoAction = createObject(WeaponAutoAction);
		
		autoAction.setAutoActionInfo(unit, combination);
		autoActionArray.push(autoAction);
	},
	
	_pushItem: function(unit, autoActionArray, combination) {
		var autoAction = createObject(ItemAutoAction);
		
		autoAction.setAutoActionInfo(unit, combination);
		autoActionArray.push(autoAction);
	},
	
	_pushSkill: function(unit, autoActionArray, combination) {
		var autoAction = createObject(SkillAutoAction);
		
		autoAction.setAutoActionInfo(unit, combination);
		autoActionArray.push(autoAction);
	},
	
	_pushWait: function(unit, autoActionArray, combination) {
		var autoAction = createObject(WaitAutoAction);
		
		autoAction.setAutoActionInfo(unit, combination);
		autoActionArray.push(autoAction);
	},
	
	_pushScroll: function(unit, autoActionArray, combination) {
		var autoAction;
		
		if (CurrentMap.isCompleteSkipMode()) {
			return;
		}
		
		if (EnvironmentControl.getScrollSpeedType() === SpeedType.HIGH) {
			MapView.setScroll(unit.getMapX(), unit.getMapY());
		}
		else {
			autoAction = createObject(ScrollAutoAction);
			autoAction.setAutoActionInfo(unit, combination);
			autoActionArray.push(autoAction);
		}
	},
	
	_pushCustom: function(unit, autoActionArray, combination) {
	}
};

var CombinationManager = {
	getApproachCombination: function(unit) {
		var combinationArray, combinationIndex, combination;
		var simulator = root.getCurrentSession().createMapSimulator();
		var misc = CombinationBuilder.createMisc(unit, simulator);
		var isRange = true;
		
		// 検証の範囲は、ユニットの移動力の範囲内
		simulator.startSimulation(unit, ParamBonus.getMov(unit));
		
		// 行動に関する組み合わせの配列を作成する
		combinationArray = CombinationBuilder.createApproachCombinationArray(misc);
		if (combinationArray.length === 0) {
			combinationArray = this._getShortcutCombinationArray(misc);
			if (combinationArray.length === 0) {
				return null;
			}
			isRange = false;
		}
		
		// 組み合わせの配列から最も優れたものを取得
		combinationIndex = CombinationSelector.getCombinationIndex(unit, combinationArray);
		if (combinationIndex < 0) {
			return null;
		}
		
		// これにより、combinationに最良の組み合わせが格納される
		combination = combinationArray[combinationIndex];
		
		if (isRange) {
			// unitの現在位置から、combination.posIndexが示す位置までの移動経路を作成する
			combination.cource = CourceBuilder.createRangeCource(unit, combination.posIndex, simulator);
		}
		else {
			combination.cource = CourceBuilder.createExtendCource(unit, combination.posIndex, simulator);
		}
		
		return combination;
	},
	
	getWaitCombination: function(unit) {
		var combinationArray, combinationIndex, combination;
		var simulator = root.getCurrentSession().createMapSimulator();
		var misc = CombinationBuilder.createMisc(unit, simulator);
		
		// 待機の場合は移動力を0にする
		simulator.startSimulation(unit, 0);
		
		// 行動に関する組み合わせの配列を作成する
		combinationArray = CombinationBuilder.createApproachCombinationArray(misc);
		if (combinationArray.length === 0) {
			return null;
		}
		
		// 組み合わせの配列から最も優れたものを取得
		combinationIndex = CombinationSelector.getCombinationIndex(unit, combinationArray);
		if (combinationIndex < 0) {
			return null;
		}
		
		// これにより、combinationに最良の組み合わせが格納される
		combination = combinationArray[combinationIndex];
		
		// 移動しないためコースは空白
		combination.cource = [];
		
		return combination;
	},
	
	getMoveCombination: function(unit, x, y, moveAIType) {
		var simulator, goalIndex, blockUnitArray, data, moveCource, combination;
		
		if (unit.getMapX() === x && unit.getMapY() === y) {
			// 現在位置が移動地点の場合は移動しない
			return StructureBuilder.buildCombination();
		}
		
		simulator = root.getCurrentSession().createMapSimulator();
		simulator.startSimulation(unit, CurrentMap.getWidth() * CurrentMap.getHeight());
		
		goalIndex = CurrentMap.getIndex(x, y);
		blockUnitArray = [];
		
		if (this._getBlockUnit(unit, x, y) !== null) {
			// 目標地点に相手ユニット(同盟なら敵、敵なら自軍か同盟)がいるため、コースを作らない。
			// 同種ユニットはcreateExtendCourceで調整されるため扱わない。
			moveCource = [];
		}
		else {
			moveCource = CourceBuilder.createExtendCource(unit, goalIndex, simulator);
		}
		
		if (moveCource.length === 0) {
			// goalIndexの位置に移動できないため、代わりとしてなるべくgoalIndexに近い位置を取得する
			data = CourceBuilder.getValidGoalIndex(unit, goalIndex, simulator, moveAIType);
			if (goalIndex !== data.goalIndex) {
				// 新しい目標地点を見つけたので保存
				goalIndex = data.goalIndex;
				// 新しい目標地点を元にコースを作成
				moveCource = CourceBuilder.createExtendCource(unit, goalIndex, simulator);
			}
			
			// 目標地点までの通路を塞いでいたユニット群を保存
			blockUnitArray = data.blockUnitArray;
		}
		
		if (moveAIType === MoveAIType.MOVEONLY || this._isReached(unit, x, y, moveCource)) {
			// 「常に移動のみ」である場合か、目標地点に到達できる場合は、
			// 後続の処理で移動だけが行われる。
		}
		else if (moveAIType === MoveAIType.BLOCK) {
			// 「目標地点が塞がれている場合のみ攻撃」
			combination = this._getBlockCombination(unit, blockUnitArray);
			if (combination !== null) {
				return combination;
			}
		}
		else if (moveAIType === MoveAIType.APPROACH) {
			// 「攻撃できる場合は攻撃」の場合は直ちにgetApproachCombinationを呼び出してもよいが、
			// 塞いでいるユニットがいるならばそれを優先的に狙うべきとして_getBlockCombinationを呼び出している。
			combination = this._getBlockCombination(unit, blockUnitArray);
			if (combination !== null) {
				return combination;
			}
			
			combination = this.getApproachCombination(unit);
			if (combination !== null) {
				return combination;
			}
		}
		
		combination = StructureBuilder.buildCombination();
		combination.cource = moveCource;
		
		return combination;
	},
	
	getEstimateCombination: function(unit) {
		var combinationArray, combinationIndex, combination;
		var simulator = root.getCurrentSession().createMapSimulator();
		var misc = CombinationBuilder.createMisc(unit, simulator);
			
		// 検証の範囲は、マップ全体
		simulator.startSimulation(unit, CurrentMap.getWidth() * CurrentMap.getHeight());
		
		// 移動に関する組み合わせの配列を作成する
		combinationArray = CombinationBuilder.createMoveCombinationArray(misc);
		if (combinationArray.length === 0) {
			combinationArray = this._getChaseCombinationArray(misc);
			if (combinationArray.length === 0) {
				return null;
			}
		}
		
		// 組み合わせの配列から最も優れたもののインデックスを取得
		combinationIndex = CombinationSelector.getEstimateCombinationIndex(unit, combinationArray);
		if (combinationIndex < 0) {
			return null;
		}
		
		// これにより、combinationに最良の組み合わせが格納される
		combination = combinationArray[combinationIndex];
		
		// combination.posIndexには移動すべき位置を表すindexが格納されている。
		// そのindexが示す位置に、どのようなコースをたどって移動するかをcreateExtendCourceで求める。
		combination.cource = CourceBuilder.createExtendCource(unit, combination.posIndex, simulator);
		
		return combination;
	},
	
	_getBlockCombination: function(unit, blockUnitArray) {
		var combinationArray, combinationIndex, combination;
		var simulator = root.getCurrentSession().createMapSimulator();
		var misc = CombinationBuilder.createMisc(unit, simulator);
		
		// 検証の範囲は、ユニットの移動力の範囲内
		simulator.startSimulation(unit, ParamBonus.getMov(unit));
		
		misc.blockList = StructureBuilder.buildDataList();
		misc.blockList.setDataArray(blockUnitArray);
		
		// 行動に関する組み合わせの配列を作成する
		combinationArray = CombinationBuilder.createBlockCombinationArray(misc);
		if (combinationArray.length === 0) {
			return null;
		}
		
		// 組み合わせの配列から最も優れたものを取得
		combinationIndex = CombinationSelector.getCombinationIndex(unit, combinationArray);
		if (combinationIndex < 0) {
			return null;
		}
		
		// これにより、combinationに最良の組み合わせが格納される
		combination = combinationArray[combinationIndex];
		
		// unitの現在位置から、combination.posIndexが示す位置までの移動経路を作成する
		combination.cource = CourceBuilder.createRangeCource(unit, combination.posIndex, simulator);
		
		return combination;
	},
	
	_getBlockUnit: function(unit, x, y) {
		var type, targetType;
		var targetUnit = PosChecker.getUnitFromPos(x, y);
		
		if (targetUnit === null) {
			return null;
		}
		
		type = unit.getUnitType();
		targetType = targetUnit.getUnitType();
		
		if (type === UnitType.PLAYER || type === UnitType.ALLY) {
			if (targetType === UnitType.PLAYER || targetType === UnitType.ALLY) {
				return null;
			}
		}
		else {
			if (targetType === UnitType.ENEMY) {
				return null;
			}
		}
		
		return targetUnit;
	},
	
	_isTargetBlock: function(unit, xGoal, yGoal) {
		var type, targetType;
		var targetUnit = PosChecker.getUnitFromPos(xGoal, yGoal);
		
		if (targetUnit === null) {
			return false;
		}
		
		type = unit.getUnitType();
		targetType = targetUnit.getUnitType();
		
		if (type === UnitType.PLAYER || type === UnitType.ALLY) {
			if (targetType === UnitType.PLAYER || targetType === UnitType.ALLY) {
				return false;
			}
		}
		else {
			if (targetType === UnitType.ENEMY) {
				return false;
			}
		}
		
		return true;
	},
	
	_isReached: function(unit, xGoal, yGoal, moveCource) {
		var i, direction;
		var count = moveCource.length;
		var x = unit.getMapX();
		var y = unit.getMapY();
		
		for (i = 0; i < count; i++) {
			direction = moveCource[i];
			x += XPoint[direction];
			y += YPoint[direction];
		}
		
		return x === xGoal && y === yGoal;
	},
	
	_getChaseCombinationArray: function(misc) {
		// このメソッドは、unitがどこへ移動しても攻撃を行えない場合に呼ばれる。
		// たとえば、狭い一本道で2つのユニットがぶつかっている場合など。
		// このような場合、何も行わず待機というのもあるが、敵にできるだけ近づいたほうがよいと判断したため、
		// そのための処理を行っている。
		// 視覚的には、このメソッドにより、ユニットが狭い場所で渋滞を起こしているように見えることになる。
		// 以下のようにすれば、追跡はせず、渋滞は発生しない。
		// return [];
		
		misc.isForce = true;
		
		return CombinationBuilder.createMoveCombinationArray(misc);
	},
	
	_getShortcutCombinationArray: function(misc) {
		var count = misc.costArrayUnused.length;
		
		// countが0でない場合は、本来なら敵に攻撃できたけれども、
		// 同軍ユニットと被るため、攻撃できなかったことを意味する。
		// この場合は、その被る位置になるべく近い位置に移動するため、
		// misc.isForceをtrueにする。
		// countが0の場合は、元々敵に攻撃できないため続行しない。
		if (count === 0) {
			return [];
		}
		
		misc.isForce = true;
		
		return CombinationBuilder.createApproachCombinationArray(misc);
	}
};

var CombinationBuilder = {
	createApproachCombinationArray: function(misc) {
		return this._createCombinationArray(misc);
	},
	
	createWaitCombinationArray: function(misc) {
		return this._createCombinationArray(misc);
	},
	
	createMoveCombinationArray: function(misc) {
		return this._createCombinationArray(misc);
	},
	
	createBlockCombinationArray: function(misc) {
		return this._createCombinationArray(misc);
	},
	
	createMisc: function(unit, simulator) {
		var misc = {};
		
		misc.unit = unit;
		misc.simulator = simulator;
		misc.disableFlag = unit.getAIPattern().getDisableFlag();
		misc.blockList = null;
		misc.combinationArray = [];
		misc.costArrayUnused = [];
		
		return misc;
	},
	
	_resetMisc: function(misc) {
		misc.item = null;
		misc.skill = null;
		misc.actionTargetType = 0;
		misc.indexArray = [];
		misc.targetUnit = null;
		misc.costArray = [];
		misc.posIndex = 0;
		misc.movePoint = 0;
	},
	
	_createCombinationArray: function(misc) {
		var i, count, builder;
		var groupArray = [];
		
		this._configureCombinationCollector(groupArray);
		
		count = groupArray.length;
		for (i = 0; i < count; i++) {
			this._resetMisc(misc);
			builder = groupArray[i];
			// 内部でcombinationオブジェクトを作成し、misc.combinationArrayに追加する
			builder.collectCombination(misc);
		}
		
		return misc.combinationArray;
	},
	
	_configureCombinationCollector: function(groupArray) {
		groupArray.appendObject(CombinationCollector.Weapon);
		groupArray.appendObject(CombinationCollector.Item);
		groupArray.appendObject(CombinationCollector.Skill);
	}
};

// どの場所に移動し、どの武器を選択し、どの相手に攻撃するかといった組み合わせの配列を作成するのがCombinationBuilder。
// その組み合わせの配列から、最も優れたものを選ぶのがCombinationSelector。
var CombinationSelector = {
	_scorerArray: null,
	
	// combinationArrayの中からベストなインデックスを取得する
	getCombinationIndex: function(unit, combinationArray) {
		var index, combination, costIndex, costData;
		
		// どの組み合わせを使用するかを取得
		index = this._getBestCombinationIndex(unit, combinationArray);
		if (index < 0) {
			return -1;
		}
		
		combination = combinationArray[index];
		
		if (combination.costArray.length === 0) {
			combination.posIndex = CurrentMap.getIndex(unit.getMapX(), unit.getMapY());
			combination.movePoint = 0;
			return index;
		}
		
		// どの位置を使用するかを取得
		costIndex = this._getBestCostIndex(unit, combination);
		if (costIndex < 0) {
			return -1;
		}
		
		// 決定した位置を組み合わせに設定
		costData = combination.costArray[costIndex];
		combination.posIndex = costData.posIndex;
		combination.movePoint = costData.movePoint;
		
		return index;
	},
	
	// combinationArrayの中から最も少ない歩数で到達できるインデックスを取得する
	getEstimateCombinationIndex: function(unit, combinationArray) {
		var i, j, count2, combination, costData, isSet;
		var count = combinationArray.length;
		var posIndex = 0;
		var index = -1;
		var isPriority = false;
		var min = AIValue.MAX_MOVE;
		
		for (i = 0; i < count; i++) {
			combination = combinationArray[i];
			if (!this._isCombinationEnabled(unit, combination)) {
				continue;
			}
			
			count2 = combination.costArray.length;
			for (j = 0; j < count2; j++) {
				costData = combination.costArray[j];
				isSet = false;
				// combination.isPriorityが有効な場合は、遠くてもそちらが優先される。
				if (combination.isPriority) {
					// 初めて検出した場合は、無条件にisSetをtrueにする
					if (!isPriority) {
						isPriority = true;
						isSet = true;
					}
					else if (costData.movePoint < min) {
						isSet = true;
					}
				}
				else if (isPriority) {
					// 一度でも鍵の行動を検出した場合は、通常の行動を許可しない
					isSet = false;
				}
				else if (costData.movePoint < min) {
					isSet = true;
				}
				
				if (isSet) {
					min = costData.movePoint;
					posIndex = costData.posIndex;
					index = i;
				}
			}
		}
		
		if (index < 0) {
			return -1;
		}
		
		combinationArray[index].posIndex = posIndex;
		combinationArray[index].movePoint = min;
	
		return index;
	},
	
	_isCombinationEnabled: function(unit, combination) {
		var subject;
		
		if (combination.item === null || combination.item.isWeapon()) {
			return true;
		}
		
		subject = createObject(AIScorer.Item);
		
		// アイテムを使用する相手として妥当かを確認する。
		// たとえば、HPが減っていない場合は、
		// 回復アイテムを使用する必要はないといえる。
		return subject.getScore(unit, combination) >= 0;
	},
	
	_getBestCombinationIndex: function(unit, combinationArray) {
		var i, count, totalScore;
		var scoreArray = [];
		
		// 第1ステージの処理に必要なオブジェクトを用意する。
		// 第1ステージでは、どの武器で誰を攻撃するかを決定する。
		this._scorerArray = [];
		this._configureScorerFirst(this._scorerArray);
		
		count = combinationArray.length;
		for (i = 0; i < count; i++) {
			totalScore = this._getTotalScore(unit, combinationArray[i]);
			scoreArray.push(totalScore);
		}
		
		return this._getBestIndexFromScore(scoreArray);
	},
	
	_getBestCostIndex: function(unit, combination) {
		var i, count, totalScore, costData;
		var scoreArray = [];
		
		// 第2ステージの処理に必要なオブジェクトを用意する。
		// 第1ステージでは武器と相手を決定しているが、
		// その相手にどの位置から攻撃するかまでは決定していない。
		// 第2ステージでは、その位置を決定する。
		this._scorerArray = [];
		this._configureScorerSecond(this._scorerArray);
		
		// combination.costArrayは、攻撃可能な位置を格納した配列であるため、その数だけループする
		count = combination.costArray.length;
		for (i = 0; i < count; i++) {
			// _getTotalScoreの内部処理のため、位置と消費移動力を一時的に設定する。
			costData = combination.costArray[i];
			combination.posIndex = costData.posIndex;
			combination.movePoint = costData.movePoint;
			
			totalScore = this._getTotalScore(unit, combination);
			scoreArray.push(totalScore);
		}
		
		return this._getBestIndexFromScore(scoreArray);
	},
	
	_getBestIndexFromScore: function(scoreArray) {
		var i;
		var max = -1;
		var index = -1;
		var count = scoreArray.length;
		
		for (i = 0; i < count; i++) {
			// 最も大きいスコアを保存
			if (scoreArray[i] > max) {
				max = scoreArray[i];
				index = i;
			}
		}
		
		return index;
	},
	
	_getTotalScore: function(unit, combination) {
		var i;
		var totalScore = 0;
		var count = this._scorerArray.length;
		
		for (i = 0; i < count; i++) {
			totalScore += this._scorerArray[i].getScore(unit, combination);
		}
		
		return totalScore;
	},
	
	_configureScorerFirst: function(groupArray) {
		groupArray.appendObject(AIScorer.Weapon);
		groupArray.appendObject(AIScorer.Item);
		groupArray.appendObject(AIScorer.Skill);
	},
	
	_configureScorerSecond: function(groupArray) {
		groupArray.appendObject(AIScorer.Counterattack);
		groupArray.appendObject(AIScorer.Avoid);
	}
};
